from rest_framework import serializers

from apps.accounts.models import AuditLog, DeviceSession, OAuthToken, User


class GoogleLoginRequestSerializer(serializers.Serializer):
    code = serializers.CharField(trim_whitespace=True, min_length=10)


class UserSerializer(serializers.ModelSerializer):
    """Read-only profile representation, including derived connection status."""

    google_connected = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "full_name",
            "avatar_url",
            "role",
            "is_email_verified",
            "google_connected",
            "created_at",
        ]
        read_only_fields = fields

    def get_google_connected(self, obj) -> bool:
        return obj.oauth_tokens.filter(provider=OAuthToken.Provider.GOOGLE).exists()


class UserUpdateSerializer(serializers.ModelSerializer):
    """Writable subset of the profile — only what a user may self-edit."""

    class Meta:
        model = User
        fields = ["full_name", "avatar_url"]

    def validate_full_name(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Full name can't be empty.")
        return value


class TokenPairResponseSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    user = UserSerializer()


class DeviceSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeviceSession
        fields = ["id", "user_agent", "ip_address", "is_revoked", "last_active_at", "created_at"]
        read_only_fields = fields


class AuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = AuditLog
        fields = ["id", "action", "metadata", "ip_address", "created_at"]
        read_only_fields = fields
