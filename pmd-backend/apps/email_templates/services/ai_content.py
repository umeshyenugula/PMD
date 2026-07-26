"""
Groq-powered AI content generation for email-builder block copy (Part 4b —
see INTEGRATION.md "Still pending").

Talks to Groq's OpenAI-compatible chat completions endpoint directly via
`requests`, the same "hit the provider's REST API with requests, no SDK"
approach `apps.accounts.oauth` already uses for Google.
"""
from __future__ import annotations

import logging

import requests
from django.conf import settings

logger = logging.getLogger("apps.security")

GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions"

# Per-block-type guidance keeps generations short and usable as-is instead of
# needing to be trimmed to fit the block — matches the block types the
# builder actually has free-text content for (see EmailTemplate.KNOWN_BLOCK_TYPES).
_BLOCK_GUIDANCE = {
    "heading": "a short, punchy heading (under 12 words, no trailing period)",
    "text": "a concise paragraph of body copy (2-4 sentences)",
    "button": "a short call-to-action button label (2-5 words, no trailing period, no quotes)",
}


class AIContentError(Exception):
    pass


class GroqContentService:
    def generate_copy(self, *, block_type: str, prompt: str, tone: str = "friendly") -> str:
        if not settings.GROQ_API_KEY:
            raise AIContentError("AI content generation is not configured on this server.")

        guidance = _BLOCK_GUIDANCE.get(block_type, "a short piece of email marketing copy")
        system_prompt = (
            "You write copy for blocks in a marketing/transactional email builder. "
            f"Write {guidance}. Tone: {tone}. "
            "Return ONLY the copy itself — no quotes, no markdown, no preamble, no explanation."
        )

        try:
            response = requests.post(
                GROQ_CHAT_COMPLETIONS_URL,
                headers={
                    "Authorization": f"Bearer {settings.GROQ_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.GROQ_MODEL,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": prompt},
                    ],
                    "temperature": 0.7,
                    "max_tokens": 300,
                },
                timeout=20,
            )
        except requests.RequestException:
            logger.warning("groq_generate_unreachable")
            raise AIContentError("Couldn't reach the AI content service. Please try again.")

        if not response.ok:
            logger.warning("groq_generate_failed", extra={"status": response.status_code})
            raise AIContentError("Couldn't reach the AI content service. Please try again.")

        try:
            content = response.json()["choices"][0]["message"]["content"]
        except (KeyError, IndexError, ValueError):
            raise AIContentError("The AI content service returned an unexpected response.")

        return content.strip().strip('"')


groq_content_service = GroqContentService()
