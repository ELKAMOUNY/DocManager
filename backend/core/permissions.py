from rest_framework.permissions import BasePermission

class IsAdmin(BasePermission):
    message = "Accès réservé aux administrateurs."
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_admin())

class IsManagerOrAdmin(BasePermission):
    message = "Accès réservé aux managers et administrateurs."
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_manager())

class IsOwnerOrAdmin(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.is_admin(): return True
        owner = getattr(obj, 'uploaded_by', None) or getattr(obj, 'created_by', None)
        return owner == request.user
