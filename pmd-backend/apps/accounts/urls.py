from django.urls import path

from apps.accounts.views import (
    ActivityListView,
    GoogleLoginView,
    LogoutAllView,
    MeView,
    SessionListView,
    SessionRevokeView,
    TokenRefreshView,
)

app_name = "accounts"

urlpatterns = [
    path("google/", GoogleLoginView.as_view(), name="google-login"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("me/", MeView.as_view(), name="me"),
    path("sessions/", SessionListView.as_view(), name="sessions"),
    path("sessions/<uuid:session_id>/revoke/", SessionRevokeView.as_view(), name="session-revoke"),
    path("logout-all/", LogoutAllView.as_view(), name="logout-all"),
    path("activity/", ActivityListView.as_view(), name="activity"),
]
