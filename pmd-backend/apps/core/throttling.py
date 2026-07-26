from rest_framework.throttling import AnonRateThrottle, ScopedRateThrottle, SimpleRateThrottle


class BurstRateThrottle(SimpleRateThrottle):
    """Caps rapid-fire requests per user/IP within a short window."""

    scope = "burst"

    def get_cache_key(self, request, view):
        ident = request.user.pk if request.user and request.user.is_authenticated else self.get_ident(request)
        return self.cache_format % {"scope": self.scope, "ident": ident}


class SustainedRateThrottle(SimpleRateThrottle):
    """Caps total requests per user/IP over a longer window."""

    scope = "sustained"

    def get_cache_key(self, request, view):
        ident = request.user.pk if request.user and request.user.is_authenticated else self.get_ident(request)
        return self.cache_format % {"scope": self.scope, "ident": ident}


class LoginRateThrottle(AnonRateThrottle):
    """Stricter throttle applied specifically to login/OAuth-exchange endpoints."""

    scope = "login"
