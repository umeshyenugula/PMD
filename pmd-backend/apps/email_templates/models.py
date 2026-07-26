import uuid

from django.conf import settings
from django.db import models


class EmailTemplate(models.Model):
    """
    A saved email-builder document: a name plus the ordered list of block
    dicts produced by the frontend's `emailBlockSchema` (see
    pmd-frontend/features/email-builder/schemas/block.schema.ts).

    `blocks` is stored as opaque JSON rather than modeled block-by-block —
    the frontend owns the block shape and is free to add new block types
    without a backend migration; `EmailTemplateWriteSerializer.validate_blocks`
    only checks the structural minimum (id + a known type) needed to render
    and to keep obviously malformed data out.
    """

    KNOWN_BLOCK_TYPES = ("text", "heading", "image", "button", "divider", "spacer")

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="email_templates"
    )
    name = models.CharField(max_length=120)
    blocks = models.JSONField(default=list, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "email_templates"
        ordering = ["-updated_at"]
        indexes = [models.Index(fields=["user", "-updated_at"])]

    def __str__(self):
        return f"{self.name} · {self.user_id}"
