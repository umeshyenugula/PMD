"""
Google OAuth 2.0 authorization-code flow, server-side only.

Flow:
  1. Frontend redirects user to Google's consent screen (client-side, using
     GOOGLE_CLIENT_ID + GOOGLE_REDIRECT_URI — no secret needed there).
  2. Google redirects back to the frontend with a one-time `code`.
  3. Frontend POSTs that code to /api/v1/auth/google/ (see views.py).
  4. This module exchanges the code for tokens using the CLIENT SECRET,
     which never leaves the backend.
  5. Refresh token is encrypted and stored server-side; only Anthropic's own
     JWT pair goes back to the frontend. The Google refresh token is never
     serialized into any API response.
"""
import logging

import requests
from django.conf import settings
from requests import RequestException

logger = logging.getLogger("apps.security")

GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo"


class GoogleOAuthError(Exception):
    pass


class GoogleOAuthService:
    def exchange_code(self, code: str) -> dict:
        """Exchange an authorization code for access/refresh tokens."""
        try:
            response = requests.post(
                GOOGLE_TOKEN_URL,
                data={
                    "code": code,
                    "client_id": settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "redirect_uri": settings.GOOGLE_REDIRECT_URI,
                    "grant_type": "authorization_code",
                },
                timeout=10,
            )
        except RequestException as exc:
            logger.warning("google_oauth_exchange_request_failed", extra={"error": str(exc)})
            raise GoogleOAuthError("Couldn't reach Google OAuth. Please try again.") from exc

        if not response.ok:
            logger.warning("google_oauth_exchange_failed", extra={"status": response.status_code})
            raise GoogleOAuthError("Failed to exchange authorization code with Google.")

        try:
            data = response.json()
        except ValueError as exc:
            logger.warning("google_oauth_exchange_invalid_json")
            raise GoogleOAuthError("Google returned an invalid token response.") from exc

        if "access_token" not in data:
            logger.warning("google_oauth_exchange_missing_access_token")
            raise GoogleOAuthError("Google token response was missing access credentials.")

        return data

    def refresh_access_token(self, refresh_token: str) -> dict:
        try:
            response = requests.post(
                GOOGLE_TOKEN_URL,
                data={
                    "refresh_token": refresh_token,
                    "client_id": settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "grant_type": "refresh_token",
                },
                timeout=10,
            )
        except RequestException as exc:
            logger.warning("google_oauth_refresh_request_failed", extra={"error": str(exc)})
            raise GoogleOAuthError("Couldn't reach Google OAuth. Please try again.") from exc

        if not response.ok:
            logger.warning("google_oauth_refresh_failed", extra={"status": response.status_code})
            raise GoogleOAuthError("Failed to refresh Google access token.")

        try:
            data = response.json()
        except ValueError as exc:
            logger.warning("google_oauth_refresh_invalid_json")
            raise GoogleOAuthError("Google returned an invalid refresh response.") from exc

        if "access_token" not in data:
            logger.warning("google_oauth_refresh_missing_access_token")
            raise GoogleOAuthError("Google refresh response was missing access credentials.")

        return data

    def fetch_userinfo(self, access_token: str) -> dict:
        try:
            response = requests.get(
                GOOGLE_USERINFO_URL,
                headers={"Authorization": f"Bearer {access_token}"},
                timeout=10,
            )
        except RequestException as exc:
            logger.warning("google_userinfo_request_failed", extra={"error": str(exc)})
            raise GoogleOAuthError("Couldn't reach Google user profile API. Please try again.") from exc

        if not response.ok:
            raise GoogleOAuthError("Failed to fetch Google user profile.")

        try:
            data = response.json()
        except ValueError as exc:
            logger.warning("google_userinfo_invalid_json")
            raise GoogleOAuthError("Google returned an invalid user profile response.") from exc

        if "email" not in data:
            logger.warning("google_userinfo_missing_email")
            raise GoogleOAuthError("Google account email is unavailable for this login.")

        return data


google_oauth_service = GoogleOAuthService()
