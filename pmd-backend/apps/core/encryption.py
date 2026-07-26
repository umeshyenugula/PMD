"""
Symmetric encryption for sensitive data at rest (OAuth refresh/access tokens).

Uses Fernet (AES-128-CBC + HMAC) with a key from settings, itself sourced
from the environment. Never log or return decrypted tokens to the frontend.
"""
from cryptography.fernet import Fernet, InvalidToken
from django.conf import settings


class TokenCipher:
    def __init__(self, key: str | None = None):
        key = key or settings.TOKEN_ENCRYPTION_KEY
        self._fernet = Fernet(key.encode() if isinstance(key, str) else key)

    def encrypt(self, plaintext: str) -> str:
        if not plaintext:
            return ""
        return self._fernet.encrypt(plaintext.encode()).decode()

    def decrypt(self, ciphertext: str) -> str:
        if not ciphertext:
            return ""
        try:
            return self._fernet.decrypt(ciphertext.encode()).decode()
        except InvalidToken as exc:
            raise ValueError("Could not decrypt token — key mismatch or corrupted data.") from exc


token_cipher = TokenCipher()
