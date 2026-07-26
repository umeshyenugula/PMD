from rest_framework import serializers

from apps.email_templates.models import EmailTemplate


class EmailTemplateListSerializer(serializers.ModelSerializer):
    """Lightweight shape for the list view — omits `blocks` (can get large)."""

    block_count = serializers.SerializerMethodField()

    class Meta:
        model = EmailTemplate
        fields = ["id", "name", "block_count", "created_at", "updated_at"]
        read_only_fields = fields

    def get_block_count(self, obj) -> int:
        return len(obj.blocks or [])


class EmailTemplateSerializer(serializers.ModelSerializer):
    """Full read representation, including the block tree."""

    class Meta:
        model = EmailTemplate
        fields = ["id", "name", "blocks", "created_at", "updated_at"]
        read_only_fields = fields


class EmailTemplateWriteSerializer(serializers.ModelSerializer):
    """Create/update payload. Also reused (unsaved) by the stateless preview endpoint."""

    class Meta:
        model = EmailTemplate
        fields = ["name", "blocks"]

    def validate_name(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Template name is required.")
        return value

    def validate_blocks(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("blocks must be a list.")
        for block in value:
            if not isinstance(block, dict):
                raise serializers.ValidationError("Each block must be an object.")
            if "id" not in block or "type" not in block:
                raise serializers.ValidationError("Each block needs an 'id' and a 'type'.")
            if block["type"] not in EmailTemplate.KNOWN_BLOCK_TYPES:
                raise serializers.ValidationError(f"Unknown block type: {block['type']!r}")
        return value


class AIGenerateContentRequestSerializer(serializers.Serializer):
    """POST /email-templates/ai/generate/ — generate copy for a single block (Part 4b)."""

    block_type = serializers.ChoiceField(choices=EmailTemplate.KNOWN_BLOCK_TYPES)
    prompt = serializers.CharField(max_length=500)
    tone = serializers.CharField(max_length=40, required=False, default="friendly")

    def validate_prompt(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Describe what the copy should say.")
        return value


class EmailTemplateSendRequestSerializer(serializers.Serializer):
    """POST /email-templates/<id>/send/ — send a saved template via Gmail (Part 4b)."""

    to = serializers.EmailField()
    subject = serializers.CharField(max_length=200)

    def validate_subject(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Subject is required.")
        return value
