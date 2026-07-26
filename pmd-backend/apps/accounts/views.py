from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView as SimpleJWTTokenRefreshView

from apps.accounts.models import AuditLog, DeviceSession
from apps.accounts.oauth import GoogleOAuthError
from apps.accounts.serializers import (
    AuditLogSerializer,
    DeviceSessionSerializer,
    GoogleLoginRequestSerializer,
    TokenPairResponseSerializer,
    UserSerializer,
    UserUpdateSerializer,
)
from apps.accounts.services import auth_service
from apps.core.pagination import StandardResultsSetPagination
from apps.core.throttling import LoginRateThrottle


def _client_ip(request):
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    return forwarded.split(",")[0].strip() if forwarded else request.META.get("REMOTE_ADDR")


class GoogleLoginView(APIView):
    """
    POST /api/v1/auth/google/
    Body: {"code": "<authorization code from Google's consent redirect>"}

    Exchanges the code server-side (using the client secret), upserts the
    user, encrypts + stores Google's tokens, and returns Anthropic's own
    JWT pair. Google's refresh token never appears in this response.
    """

    permission_classes = [AllowAny]
    throttle_classes = [LoginRateThrottle]
    serializer_class = GoogleLoginRequestSerializer

    def post(self, request):
        serializer = GoogleLoginRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            result = auth_service.login_with_google(
                code=serializer.validated_data["code"],
                user_agent=request.META.get("HTTP_USER_AGENT", ""),
                ip_address=_client_ip(request),
            )
        except GoogleOAuthError as exc:
            return Response(
                {"success": False, "error": {"detail": str(exc)}},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        payload = {
            "access": result["access"],
            "refresh": result["refresh"],
            "user": UserSerializer(result["user"]).data,
        }
        out = TokenPairResponseSerializer(payload).data
        return Response({"success": True, "data": out}, status=status.HTTP_200_OK)


class TokenRefreshView(SimpleJWTTokenRefreshView):
    """
    POST /api/v1/auth/token/refresh/
    Body: {"refresh": "<refresh token>"}

    Thin subclass of SimpleJWT's own view: rotation + blacklisting of the
    old refresh token is handled by ROTATE_REFRESH_TOKENS /
    BLACKLIST_AFTER_ROTATION in settings — no custom logic needed here,
    just the consistent {"success": ...} response envelope.
    """

    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            response.data = {"success": True, "data": response.data}
        return response


class MeView(APIView):
    """
    GET /api/v1/auth/me/ — returns the authenticated user's profile.
    PATCH /api/v1/auth/me/ — updates the self-editable subset (full_name, avatar_url).
    """

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response({"success": True, "data": UserSerializer(request.user).data})

    def patch(self, request):
        serializer = UserUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        AuditLog.objects.create(
            user=request.user,
            action="profile.update",
            metadata={"fields": list(request.data.keys())},
        )
        return Response({"success": True, "data": UserSerializer(request.user).data})


class SessionListView(APIView):
    """GET /api/v1/auth/sessions/ — list this user's active device sessions."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        sessions = DeviceSession.objects.filter(user=request.user).order_by("-last_active_at")
        return Response({"success": True, "data": DeviceSessionSerializer(sessions, many=True).data})


class SessionRevokeView(APIView):
    """POST /api/v1/auth/sessions/<id>/revoke/ — revoke a single device session."""

    permission_classes = [IsAuthenticated]

    def post(self, request, session_id):
        ok = auth_service.revoke_session(user=request.user, session_id=session_id)
        if not ok:
            return Response({"success": False, "error": {"detail": "Session not found."}}, status=404)
        return Response({"success": True, "data": {"revoked": True}})


class ActivityListView(generics.ListAPIView):
    """
    GET /api/v1/auth/activity/ — paginated audit trail (logins, session
    revocations, profile edits, ...) for the authenticated user, newest first.
    """

    permission_classes = [IsAuthenticated]
    serializer_class = AuditLogSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        return AuditLog.objects.filter(user=self.request.user).order_by("-created_at")


class LogoutAllView(APIView):
    """POST /api/v1/auth/logout-all/ — revoke every session for this user."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        auth_service.logout_all(user=request.user)
        return Response({"success": True, "data": {"revoked": True}})
