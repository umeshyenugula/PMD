from typing import Any, Optional

from django.core.exceptions import ObjectDoesNotExist

from .base import BaseRepository


class PostgresRepository(BaseRepository):
    """Generic Django-ORM-backed repository. Wrap any model: PostgresRepository(User)."""

    def __init__(self, model):
        self.model = model

    def create(self, **fields) -> Any:
        return self.model.objects.create(**fields)

    def get_by_id(self, obj_id: str) -> Optional[Any]:
        try:
            return self.model.objects.get(pk=obj_id)
        except ObjectDoesNotExist:
            return None

    def get_by(self, **filters) -> Optional[Any]:
        return self.model.objects.filter(**filters).first()

    def list(self, **filters) -> list[Any]:
        return list(self.model.objects.filter(**filters))

    def update(self, obj_id: str, **fields) -> Optional[Any]:
        obj = self.get_by_id(obj_id)
        if not obj:
            return None
        for key, value in fields.items():
            setattr(obj, key, value)
        obj.save(update_fields=list(fields.keys()))
        return obj

    def delete(self, obj_id: str) -> bool:
        deleted, _ = self.model.objects.filter(pk=obj_id).delete()
        return deleted > 0
