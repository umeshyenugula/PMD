"""
Single entry point services use to get a repository, e.g.:

    from apps.db.factory import get_repository
    repo = get_repository("user")
    repo.get_by(email="a@b.com")

Switching DATABASE_ENGINE in .env from "postgres" to "mongo" changes what
get_repository() hands back, with zero changes needed in services/views —
as long as a matching Mongo Document class is registered below.
"""
from django.conf import settings

from apps.db.repositories.postgres import PostgresRepository

_MONGO_DOCUMENT_REGISTRY: dict[str, str] = {
    # "user": "apps.accounts.mongo_models.UserDocument",
}

_POSTGRES_MODEL_REGISTRY: dict[str, str] = {
    "user": "apps.accounts.models.User",
    "oauth_token": "apps.accounts.models.OAuthToken",
    "device_session": "apps.accounts.models.DeviceSession",
    "audit_log": "apps.accounts.models.AuditLog",
}


def _import_from_path(dotted_path: str):
    module_path, class_name = dotted_path.rsplit(".", 1)
    module = __import__(module_path, fromlist=[class_name])
    return getattr(module, class_name)


def get_repository(name: str):
    engine = settings.DATABASE_ENGINE
    if engine == "mongo":
        if name not in _MONGO_DOCUMENT_REGISTRY:
            raise NotImplementedError(
                f"No Mongo Document registered for '{name}'. Add it to "
                f"_MONGO_DOCUMENT_REGISTRY in apps/db/factory.py."
            )
        from apps.db.repositories.mongo import MongoRepository

        document_cls = _import_from_path(_MONGO_DOCUMENT_REGISTRY[name])
        return MongoRepository(document_cls)

    model_cls = _import_from_path(_POSTGRES_MODEL_REGISTRY[name])
    return PostgresRepository(model_cls)
