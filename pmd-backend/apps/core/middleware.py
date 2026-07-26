import logging
import time
import uuid

audit_logger = logging.getLogger("apps.audit")


class RequestIDMiddleware:
    """Attaches a unique request ID to every request/response for traceability."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        request.request_id = request.headers.get("X-Request-ID", str(uuid.uuid4()))
        response = self.get_response(request)
        response["X-Request-ID"] = request.request_id
        return response


class SecurityHeadersMiddleware:
    """Extra hardening headers not covered by SecurityMiddleware/django-csp."""

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        response.setdefault("X-Content-Type-Options", "nosniff")
        response.setdefault("X-Permitted-Cross-Domain-Policies", "none")
        response.setdefault("Cross-Origin-Opener-Policy", "same-origin")
        response.setdefault("Cross-Origin-Resource-Policy", "same-origin")
        response.setdefault("Permissions-Policy", "geolocation=(), microphone=(), camera=()")
        return response


SENSITIVE_PATHS_PREFIXES = ("/api/v1/auth/", "/api/v1/accounts/")


class AuditLogMiddleware:
    """
    Structured audit trail for auth/account-sensitive endpoints.
    Never logs tokens, passwords, or full request bodies — only metadata.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        start = time.monotonic()
        response = self.get_response(request)
        duration_ms = round((time.monotonic() - start) * 1000, 2)

        if request.path.startswith(SENSITIVE_PATHS_PREFIXES):
            user = getattr(request, "user", None)
            audit_logger.info(
                "audit_event",
                extra={
                    "request_id": getattr(request, "request_id", None),
                    "path": request.path,
                    "method": request.method,
                    "status_code": response.status_code,
                    "duration_ms": duration_ms,
                    "user_id": getattr(user, "id", None) if user and user.is_authenticated else None,
                    "ip": self._client_ip(request),
                },
            )
        return response

    @staticmethod
    def _client_ip(request):
        forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
        return forwarded.split(",")[0].strip() if forwarded else request.META.get("REMOTE_ADDR")
