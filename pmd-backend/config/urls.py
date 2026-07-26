from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

from apps.core.health import LivenessView, ReadinessView

urlpatterns = [
    path("admin/", admin.site.urls),
    # Health checks — unauthenticated, used by load balancers / orchestrators.
    path("healthz/live/", LivenessView.as_view(), name="liveness"),
    path("healthz/ready/", ReadinessView.as_view(), name="readiness"),
    path("healthz/deps/", include("health_check.urls")),
    # Versioned API
    path("api/v1/auth/", include("apps.accounts.urls")),
    path("api/v1/email-templates/", include("apps.email_templates.urls")),
    # API documentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
]
