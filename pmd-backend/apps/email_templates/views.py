from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import AuditLog
from apps.core.pagination import StandardResultsSetPagination
from apps.email_templates.models import EmailTemplate
from apps.email_templates.rendering import render_template_html
from apps.email_templates.serializers import (
    AIGenerateContentRequestSerializer,
    EmailTemplateListSerializer,
    EmailTemplateSendRequestSerializer,
    EmailTemplateSerializer,
    EmailTemplateWriteSerializer,
)
from apps.email_templates.services.ai_content import AIContentError, groq_content_service
from apps.email_templates.services.gmail_send import GmailSendError, gmail_send_service

_NOT_FOUND = Response(
    {"success": False, "error": {"detail": "Template not found."}},
    status=status.HTTP_404_NOT_FOUND,
)


class EmailTemplateListCreateView(generics.ListAPIView):
    """
    GET  /api/v1/email-templates/       — paginated list, owner's templates only.
    POST /api/v1/email-templates/       — create a new template.
    """

    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination
    serializer_class = EmailTemplateListSerializer

    def get_queryset(self):
        return EmailTemplate.objects.filter(user=self.request.user)

    def post(self, request, *args, **kwargs):
        serializer = EmailTemplateWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        template = serializer.save(user=request.user)
        return Response(
            {"success": True, "data": EmailTemplateSerializer(template).data},
            status=status.HTTP_201_CREATED,
        )


class EmailTemplateDetailView(APIView):
    """
    GET    /api/v1/email-templates/<id>/  — full template, including blocks.
    PATCH  /api/v1/email-templates/<id>/  — partial update (name and/or blocks).
    DELETE /api/v1/email-templates/<id>/  — delete.
    """

    permission_classes = [IsAuthenticated]

    def get_object(self, request, template_id):
        return EmailTemplate.objects.filter(id=template_id, user=request.user).first()

    def get(self, request, template_id):
        template = self.get_object(request, template_id)
        if template is None:
            return _NOT_FOUND
        return Response({"success": True, "data": EmailTemplateSerializer(template).data})

    def patch(self, request, template_id):
        template = self.get_object(request, template_id)
        if template is None:
            return _NOT_FOUND
        serializer = EmailTemplateWriteSerializer(template, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"success": True, "data": EmailTemplateSerializer(template).data})

    def delete(self, request, template_id):
        template = self.get_object(request, template_id)
        if template is None:
            return _NOT_FOUND
        template.delete()
        return Response({"success": True, "data": {"deleted": True}})


class EmailTemplateRenderView(APIView):
    """GET /api/v1/email-templates/<id>/render/ — email-client-safe HTML for a saved template."""

    permission_classes = [IsAuthenticated]

    def get(self, request, template_id):
        template = EmailTemplate.objects.filter(id=template_id, user=request.user).first()
        if template is None:
            return _NOT_FOUND
        html = render_template_html(name=template.name, blocks=template.blocks)
        return Response({"success": True, "data": {"html": html}})


class EmailTemplatePreviewView(APIView):
    """
    POST /api/v1/email-templates/preview/
    Body: {"name": "...", "blocks": [...]}

    Stateless render for the builder's live preview — validates the same
    shape as a real save but never touches the database, so it works for
    in-progress edits that haven't been saved yet.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = EmailTemplateWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        html = render_template_html(
            name=serializer.validated_data.get("name", "Untitled"),
            blocks=serializer.validated_data["blocks"],
        )
        return Response({"success": True, "data": {"html": html}})


class AIGenerateContentView(APIView):
    """
    POST /api/v1/email-templates/ai/generate/
    Body: {"block_type": "heading"|"text"|"button", "prompt": "...", "tone": "friendly"}

    Groq-powered copy generation for a single block (Part 4b). Stateless like
    the preview endpoint — nothing is persisted; the frontend drops the
    result straight into the block being edited and the user can still
    tweak it before saving.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = AIGenerateContentRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            content = groq_content_service.generate_copy(
                block_type=serializer.validated_data["block_type"],
                prompt=serializer.validated_data["prompt"],
                tone=serializer.validated_data.get("tone", "friendly"),
            )
        except AIContentError as exc:
            return Response(
                {"success": False, "error": {"detail": str(exc)}},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response({"success": True, "data": {"content": content}})


class EmailTemplateSendView(APIView):
    """
    POST /api/v1/email-templates/<id>/send/
    Body: {"to": "...", "subject": "..."}

    Renders the saved template exactly like EmailTemplateRenderView and sends
    it through the caller's own Gmail account — the delivery half of Part 4b
    (the `gmail.send` scope and encrypted token storage already existed from
    Part 1; apps/email_templates/services/gmail_send.py is what finally uses
    them).
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, template_id):
        template = EmailTemplate.objects.filter(id=template_id, user=request.user).first()
        if template is None:
            return _NOT_FOUND

        serializer = EmailTemplateSendRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        html = render_template_html(name=template.name, blocks=template.blocks)

        try:
            result = gmail_send_service.send(
                user=request.user,
                to=serializer.validated_data["to"],
                subject=serializer.validated_data["subject"],
                html=html,
            )
        except GmailSendError as exc:
            return Response(
                {"success": False, "error": {"detail": str(exc)}},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        AuditLog.objects.create(
            user=request.user,
            action="email_template.send",
            metadata={"template_id": str(template.id), "to": serializer.validated_data["to"]},
        )
        return Response({"success": True, "data": {"messageId": result.get("id", "")}})
