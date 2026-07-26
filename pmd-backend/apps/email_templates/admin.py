from django.contrib import admin

from apps.email_templates.models import EmailTemplate


@admin.register(EmailTemplate)
class EmailTemplateAdmin(admin.ModelAdmin):
    list_display = ("name", "user", "created_at", "updated_at")
    list_filter = ("created_at",)
    search_fields = ("name", "user__email")
    readonly_fields = ("id", "created_at", "updated_at")
