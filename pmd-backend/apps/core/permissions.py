from rest_framework.permissions import BasePermission


class HasRole(BasePermission):
    """
    Generic RBAC check. Usage: permission_classes = [HasRole("admin")]
    Roles live on the User model (see apps.accounts.models.User.role).
    """

    def __init__(self, *allowed_roles: str):
        self.allowed_roles = allowed_roles

    def __call__(self):
        # DRF instantiates permission_classes with no args; this lets HasRole
        # be used directly as a class attribute via a small factory below.
        return self

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.role in self.allowed_roles)


def has_role(*roles: str):
    """Factory so HasRole can be dropped straight into permission_classes."""

    class _RoleCheck(BasePermission):
        def has_permission(self, request, view):
            user = request.user
            return bool(user and user.is_authenticated and getattr(user, "role", None) in roles)

    return _RoleCheck


class IsOwner(BasePermission):
    """Object-level check: request.user must own the object (obj.user == request.user)."""

    def has_object_permission(self, request, view, obj):
        return getattr(obj, "user_id", None) == request.user.id
