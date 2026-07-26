import logging

from rest_framework.response import Response
from rest_framework.views import exception_handler

security_logger = logging.getLogger("apps.security")


def custom_exception_handler(exc, context):
    """
    Wraps DRF's default handler to:
      - return a consistent error envelope
      - never leak stack traces / internals to the client
      - log unexpected (5xx) errors with request context
    """
    response = exception_handler(exc, context)

    if response is not None:
        response.data = {
            "success": False,
            "error": {
                "detail": response.data.get("detail", response.data),
                "status_code": response.status_code,
            },
        }
        return response

    request = context.get("request")
    security_logger.error(
        "unhandled_exception",
        extra={
            "path": getattr(request, "path", None),
            "request_id": getattr(request, "request_id", None),
        },
        exc_info=True,
    )
    return Response(
        {"success": False, "error": {"detail": "Internal server error.", "status_code": 500}},
        status=500,
    )
