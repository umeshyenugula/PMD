from django.urls import path

from apps.email_templates.views import (
    AIGenerateContentView,
    EmailTemplateDetailView,
    EmailTemplateListCreateView,
    EmailTemplatePreviewView,
    EmailTemplateRenderView,
    EmailTemplateSendView,
)

app_name = "email_templates"

urlpatterns = [
    path("", EmailTemplateListCreateView.as_view(), name="list-create"),
    path("preview/", EmailTemplatePreviewView.as_view(), name="preview"),
    path("ai/generate/", AIGenerateContentView.as_view(), name="ai-generate"),
    path("<uuid:template_id>/", EmailTemplateDetailView.as_view(), name="detail"),
    path("<uuid:template_id>/render/", EmailTemplateRenderView.as_view(), name="render"),
    path("<uuid:template_id>/send/", EmailTemplateSendView.as_view(), name="send"),
]
