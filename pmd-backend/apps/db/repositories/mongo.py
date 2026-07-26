from typing import Any, Optional

from .base import BaseRepository


class MongoRepository(BaseRepository):
    """
    Generic mongoengine-backed repository. Wrap any Document class:
    MongoRepository(UserDocument). Mirrors PostgresRepository's interface
    exactly so apps/db/factory.py can hand either one to a service.
    """

    def __init__(self, document_cls):
        self.document_cls = document_cls

    def create(self, **fields) -> Any:
        obj = self.document_cls(**fields)
        obj.save()
        return obj

    def get_by_id(self, obj_id: str) -> Optional[Any]:
        return self.document_cls.objects(id=obj_id).first()

    def get_by(self, **filters) -> Optional[Any]:
        return self.document_cls.objects(**filters).first()

    def list(self, **filters) -> list[Any]:
        return list(self.document_cls.objects(**filters))

    def update(self, obj_id: str, **fields) -> Optional[Any]:
        obj = self.get_by_id(obj_id)
        if not obj:
            return None
        obj.update(**fields)
        return self.get_by_id(obj_id)

    def delete(self, obj_id: str) -> bool:
        obj = self.get_by_id(obj_id)
        if not obj:
            return False
        obj.delete()
        return True
