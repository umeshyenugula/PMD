"""
Sends a rendered email template through the user's own Gmail account
(Part 4b — the delivery half of INTEGRATION.md's "Send via the user's own
Gmail" pending item). The `gmail.send` OAuth scope was already requested at
login and tokens are already stored encrypted (apps.accounts.models.OAuthToken,
Part 1) — this module is what finally uses them.

Calls the Gmail REST API (`users.messages.send`) directly with `requests`
rather than pulling in google-api-python-client, matching
`apps.accounts.oauth`'s existing pattern for provider REST calls.
"""
from __future__ import annotations

import base64
import logging
from datetime import timedelta
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

import requests
from django.utils import timezone

from apps.accounts.models import OAuthToken
from apps.accounts.oauth import GoogleOAuthError, google_oauth_service

logger = logging.getLogger("apps.security")

GMAIL_SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send"
GMAIL_SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send"
_REFRESH_SKEW_SECONDS = 60


class GmailSendError(Exception):
    pass


class GmailSendService:
    def send(self, *, user, to: str, subject: str, html: str) -> dict:
        token = OAuthToken.objects.filter(user=user, provider=OAuthToken.Provider.GOOGLE).first()
        if token is None:
            raise GmailSendError("Connect a Google account before sending email.")
        if not self._has_gmail_send_scope(token.scopes):
            raise GmailSendError(
                "Reconnect your Google account and grant the send email permission before sending."
            )

        access_token = self._ensure_fresh_access_token(token)
        raw = self._build_raw_message(from_email=user.email, to=to, subject=subject, html=html)

        try:
            response = requests.post(
                GMAIL_SEND_URL,
                headers={
                    "Authorization": f"Bearer {access_token}",
                    "Content-Type": "application/json",
                },
                json={"raw": raw},
                timeout=15,
            )
        except requests.RequestException:
            logger.warning("gmail_send_unreachable", extra={"user_id": str(user.id)})
            raise GmailSendError("Couldn't reach Gmail. Please try again.")

        if not response.ok:
            logger.warning(
                "gmail_send_failed",
                extra={"user_id": str(user.id), "status": response.status_code},
            )
            if response.status_code in (401, 403):
                raise GmailSendError(
                    "Gmail refused the request — reconnect your Google account and make sure "
                    "the 'send email on your behalf' permission is granted."
                )
            raise GmailSendError("Couldn't send the email through Gmail. Please try again.")

        return response.json()

    def _build_raw_message(self, *, from_email: str, to: str, subject: str, html: str) -> str:
        message = MIMEMultipart("alternative")
        message["To"] = to
        message["From"] = from_email
        message["Subject"] = subject
        message.attach(MIMEText(html, "html"))
        return base64.urlsafe_b64encode(message.as_bytes()).decode("ascii")

    def _has_gmail_send_scope(self, scopes: str) -> bool:
        return GMAIL_SEND_SCOPE in set(scopes.split())

    def _ensure_fresh_access_token(self, token: OAuthToken) -> str:
        needs_refresh = token.expires_at is not None and token.expires_at <= (
            timezone.now() + timedelta(seconds=_REFRESH_SKEW_SECONDS)
        )
        if not needs_refresh:
            return token.access_token

        try:
            refreshed = google_oauth_service.refresh_access_token(token.refresh_token)
        except GoogleOAuthError as exc:
            raise GmailSendError(
                "Your Google connection expired — please sign in with Google again."
            ) from exc

        token.access_token = refreshed["access_token"]  # encrypted via model property setter
        token.expires_at = timezone.now() + timedelta(seconds=refreshed.get("expires_in", 3600))
        token.save(update_fields=["_access_token", "expires_at", "updated_at"])
        return token.access_token


gmail_send_service = GmailSendService()
