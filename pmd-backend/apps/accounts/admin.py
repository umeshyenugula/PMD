from django.contrib import admin

from apps.accounts.models import AuditLog, DeviceSession, OAuthToken, User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("email", "full_name", "role", "is_active", "is_email_verified", "created_at")
    search_fields = ("email", "full_name")
    list_filter = ("role", "is_active", "is_email_verified")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(OAuthToken)
class OAuthTokenAdmin(admin.ModelAdmin):
    # Never expose decrypted token values in the admin list/detail views.
    list_display = ("user", "provider", "expires_at", "updated_at")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(DeviceSession)
class DeviceSessionAdmin(admin.ModelAdmin):
    list_display = ("user", "user_agent", "ip_address", "is_revoked", "last_active_at")
    list_filter = ("is_revoked",)


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("action", "user", "ip_address", "created_at")
    list_filter = ("action",)
    readonly_fields = ("id", "created_at")
