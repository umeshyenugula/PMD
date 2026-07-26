import logging
from datetime import timedelta

from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken

from apps.accounts.models import AuditLog, DeviceSession, OAuthToken, User
from apps.accounts.oauth import GoogleOAuthError, google_oauth_service

audit_logger = logging.getLogger("apps.audit")


class AuthService:
    """
    Service layer between views and models/repositories — keeps views thin
    and business logic (upsert user, store encrypted tokens, issue JWTs,
    track device sessions) independently testable.
    """

    def login_with_google(self, *, code: str, user_agent: str, ip_address: str | None) -> dict:
        token_data = google_oauth_service.exchange_code(code)
        google_access_token = token_data.get("access_token")
        if not google_access_token:
            raise GoogleOAuthError("Google token response was missing access credentials.")
        google_refresh_token = token_data.get("refresh_token", "")
        try:
            expires_in = int(token_data.get("expires_in", 3600))
        except (TypeError, ValueError) as exc:
            raise GoogleOAuthError("Google token response had an invalid expiry value.") from exc

        profile = google_oauth_service.fetch_userinfo(google_access_token)
        profile_email = profile.get("email")
        if not profile_email:
            raise GoogleOAuthError("Google account email is unavailable for this login.")

        user, _created = User.objects.get_or_create(
            email=profile_email,
            defaults={
                "full_name": profile.get("name", ""),
                "avatar_url": profile.get("picture", ""),
                "is_email_verified": profile.get("email_verified", False),
            },
        )

        self._store_oauth_token(
            user=user,
            access_token=google_access_token,
            refresh_token=google_refresh_token,
            expires_in=expires_in,
            scope=token_data.get("scope", ""),
        )

        jwt_pair = self._issue_jwt_pair(user=user, user_agent=user_agent, ip_address=ip_address)

        audit_logger.info(
            "user_login",
            extra={"user_id": str(user.id), "provider": "google", "ip": ip_address},
        )
        AuditLog.objects.create(
            user=user, action="login.google", metadata={"user_agent": user_agent}, ip_address=ip_address
        )

        return {
            "user": user,
            "access": jwt_pair["access"],
            "refresh": jwt_pair["refresh"],
        }

    def _store_oauth_token(
        self, *, user: User, access_token: str, refresh_token: str, expires_in: int, scope: str = ""
    ):
        token = OAuthToken.objects.filter(user=user, provider=OAuthToken.Provider.GOOGLE).first()
        if not token:
            token = OAuthToken(user=user, provider=OAuthToken.Provider.GOOGLE)
        token.access_token = access_token  # encrypted via model property setter
        if refresh_token:
            # Google only returns a refresh token on the very first consent —
            # keep the previously stored one if this exchange didn't include it.
            token.refresh_token = refresh_token
        token.expires_at = timezone.now() + timedelta(seconds=expires_in)
        if scope:
            # Space-separated, as Google returns it — apps/email_templates's
            # Gmail send (Part 4b) checks for "gmail.send" here before
            # attempting to send.
            token.scopes = scope
        token.save()

    def _issue_jwt_pair(self, *, user: User, user_agent: str, ip_address: str | None) -> dict:
        refresh = RefreshToken.for_user(user)
        DeviceSession.objects.create(
            user=user,
            refresh_token_jti=str(refresh["jti"]),
            user_agent=user_agent[:512],
            ip_address=ip_address,
        )
        return {"access": str(refresh.access_token), "refresh": str(refresh)}

    def revoke_session(self, *, user: User, session_id: str) -> bool:
        from rest_framework_simplejwt.token_blacklist.models import (
            BlacklistedToken,
            OutstandingToken,
        )

        session = DeviceSession.objects.filter(id=session_id, user=user).first()
        if not session:
            return False
        session.is_revoked = True
        session.save(update_fields=["is_revoked"])

        outstanding = OutstandingToken.objects.filter(jti=session.refresh_token_jti).first()
        if outstanding:
            BlacklistedToken.objects.get_or_create(token=outstanding)

        AuditLog.objects.create(user=user, action="session.revoke", metadata={"session_id": str(session_id)})
        return True

    def logout_all(self, *, user: User):
        from rest_framework_simplejwt.token_blacklist.models import (
            BlacklistedToken,
            OutstandingToken,
        )

        jtis = DeviceSession.objects.filter(user=user, is_revoked=False).values_list(
            "refresh_token_jti", flat=True
        )
        for outstanding in OutstandingToken.objects.filter(jti__in=list(jtis)):
            BlacklistedToken.objects.get_or_create(token=outstanding)
        DeviceSession.objects.filter(user=user).update(is_revoked=True)
        AuditLog.objects.create(user=user, action="session.revoke_all")


auth_service = AuthService()
