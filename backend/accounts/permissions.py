# accounts/permissions.py
from rest_framework import permissions
from django.contrib.auth import get_user_model

User = get_user_model()


class IsPlatformUser(permissions.BasePermission):
    """
    Allow access only to platform users (platform_owner, platform_admin).
    """
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.is_platform_user()
        )


class IsPlatformOwner(permissions.BasePermission):
    """
    Allow access only to platform owners.
    """
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role == "platform_owner"
        )


class IsPlatformAdmin(permissions.BasePermission):
    """
    Allow access only to platform admins and owners.
    """
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.role in ["platform_owner", "platform_admin"]
        )


class IsTenantAdmin(permissions.BasePermission):
    """
    Allow access only to tenant admins (school_admin).
    """
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.is_tenant_user() and
            request.user.role == "school_admin"
        )


class IsTenantUser(permissions.BasePermission):
    """
    Allow access only to tenant users.
    """
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            request.user.is_tenant_user()
        )


class PlatformOrTenantAdmin(permissions.BasePermission):
    """
    Allow access to platform users or tenant admins.
    """
    
    def has_permission(self, request, view):
        return (
            request.user and
            request.user.is_authenticated and
            (request.user.is_platform_user() or 
             (request.user.is_tenant_user() and request.user.role == "school_admin"))
        ) 