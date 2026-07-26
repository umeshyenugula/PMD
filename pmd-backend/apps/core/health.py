from django.core.cache import cache
from django.db import connections
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView


class LivenessView(APIView):
    """GET /healthz/live/ — process is up. Used by orchestrators for restart decisions."""

    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "alive"})


class ReadinessView(APIView):
    """GET /healthz/ready/ — dependencies (DB, cache) are reachable. Used before routing traffic."""

    permission_classes = [AllowAny]

    def get(self, request):
        checks = {"database": self._check_db(), "cache": self._check_cache()}
        healthy = all(checks.values())
        return Response({"status": "ready" if healthy else "degraded", "checks": checks}, status=200 if healthy else 503)

    @staticmethod
    def _check_db() -> bool:
        try:
            connections["default"].cursor()
            return True
        except Exception:
            return False

    @staticmethod
    def _check_cache() -> bool:
        try:
            cache.set("healthz_probe", "1", timeout=5)
            return cache.get("healthz_probe") == "1"
        except Exception:
            return False
