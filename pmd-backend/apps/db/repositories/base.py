"""
Abstract repository interface. Services depend on this interface only —
never on Django ORM or mongoengine directly — so DATABASE_ENGINE can flip
between "postgres" and "mongo" without touching business logic.
"""
from abc import ABC, abstractmethod
from typing import Any, Optional


class BaseRepository(ABC):
    """CRUD contract every concrete repository (Postgres, Mongo, ...) must implement."""

    @abstractmethod
    def create(self, **fields) -> Any: ...

    @abstractmethod
    def get_by_id(self, obj_id: str) -> Optional[Any]: ...

    @abstractmethod
    def get_by(self, **filters) -> Optional[Any]: ...

    @abstractmethod
    def list(self, **filters) -> list[Any]: ...

    @abstractmethod
    def update(self, obj_id: str, **fields) -> Optional[Any]: ...

    @abstractmethod
    def delete(self, obj_id: str) -> bool: ...
