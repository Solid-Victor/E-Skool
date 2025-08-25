# accounts/admin.py
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth import get_user_model
from django.utils.html import format_html
from django.urls import reverse
from django.utils import timezone
from django.db.models import Q
from .models import CustomUser, Invitation

User = get_user_model()


@admin.register(CustomUser)
class CustomUserAdmin(BaseUserAdmin):
    # Display fields in the user list
    list_display = [
        "username",
        "email",
        "first_name",
        "last_name",
        "role",
        "tenant_display",
        "is_active",
        "is_verified",
        "date_joined",
    ]

    # Filters in the right sidebar
    list_filter = [
        "role",
        "tenant",
        "is_active",
        "is_verified",
        "is_staff",
        "is_superuser",
        "date_joined",
        "last_login",
    ]

    # Search fields
    search_fields = [
        "username",
        "email",
        "first_name",
        "last_name",
        "employee_id",
        "student_id",
        "parent_id",
    ]

    # Fields that can be edited directly in the list view
    list_editable = ["is_active", "is_verified"]

    # Default ordering
    ordering = ["-date_joined"]

    # Items per page
    list_per_page = 50

    # Enable date hierarchy navigation
    date_hierarchy = "date_joined"

    # Custom method to display tenant information
    def tenant_display(self, obj):
        if obj.tenant:
            return format_html(
                '<a href="{}">{}</a>',
                reverse("admin:tenants_tenant_change", args=[obj.tenant.pk]),
                obj.tenant.name,
            )
        return "Platform User"

    tenant_display.short_description = "Tenant/School"
    tenant_display.admin_order_field = "tenant__name"

    # Custom fieldsets for the user detail/edit page
    fieldsets = (
        (None, {"fields": ("username", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name", "email", "phone")}),
        (
            "Role & Organization",
            {"fields": ("role", "tenant", "employee_id", "student_id", "parent_id")},
        ),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_verified",
                    "is_staff",
                    "is_superuser",
                    "groups",
                    "user_permissions",
                ),
                "classes": ("collapse",),
            },
        ),
        (
            "Important dates",
            {"fields": ("last_login", "date_joined"), "classes": ("collapse",)},
        ),
    )

    # Fields to show when adding a new user
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "username",
                    "email",
                    "password1",
                    "password2",
                    "first_name",
                    "last_name",
                    "role",
                    "tenant",
                ),
            },
        ),
    )

    # Actions that can be performed on selected users
    actions = ["activate_users", "deactivate_users", "verify_users", "unverify_users"]

    def activate_users(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(request, f"{updated} user(s) successfully activated.")

    activate_users.short_description = "Activate selected users"

    def deactivate_users(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(request, f"{updated} user(s) successfully deactivated.")

    deactivate_users.short_description = "Deactivate selected users"

    def verify_users(self, request, queryset):
        updated = queryset.update(is_verified=True)
        self.message_user(request, f"{updated} user(s) successfully verified.")

    verify_users.short_description = "Verify selected users"

    def unverify_users(self, request, queryset):
        updated = queryset.update(is_verified=False)
        self.message_user(request, f"{updated} user(s) successfully unverified.")

    unverify_users.short_description = "Unverify selected users"

    # Override queryset to show platform users only to superusers
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        # If user is platform admin but not superuser, show all non-superusers
        elif (
            hasattr(request.user, "is_platform_user")
            and request.user.is_platform_user()
        ):
            return qs.filter(is_superuser=False)
        # If user is school admin, show only users in their tenant
        elif hasattr(request.user, "tenant") and request.user.tenant:
            return qs.filter(Q(tenant=request.user.tenant) | Q(pk=request.user.pk))
        # Otherwise, show only their own record
        else:
            return qs.filter(pk=request.user.pk)


@admin.register(Invitation)
class InvitationAdmin(admin.ModelAdmin):
    # Display fields in the invitation list
    list_display = [
        "email",
        "role",
        "tenant_display",
        "status",
        "invited_by_display",
        "created_at",
        "expires_at",
        "is_expired_display",
    ]

    # Filters in the right sidebar
    list_filter = ["status", "role", "tenant", "created_at", "expires_at"]

    # Search fields
    search_fields = [
        "email",
        "invited_by__email",
        "invited_by__first_name",
        "invited_by__last_name",
    ]

    # Default ordering
    ordering = ["-created_at"]

    # Items per page
    list_per_page = 50

    # Enable date hierarchy navigation
    date_hierarchy = "created_at"

    # Read-only fields
    readonly_fields = [
        "token",
        "created_at",
        "accepted_at",
        "accepted_user",
        "is_expired_display",
    ]

    # Custom method to display tenant information
    def tenant_display(self, obj):
        if obj.tenant:
            return format_html(
                '<a href="{}">{}</a>',
                reverse("admin:tenants_tenant_change", args=[obj.tenant.pk]),
                obj.tenant.name,
            )
        return "No Tenant"

    tenant_display.short_description = "School/Tenant"
    tenant_display.admin_order_field = "tenant__name"

    # Custom method to display who sent the invitation
    def invited_by_display(self, obj):
        if obj.invited_by:
            return format_html(
                '<a href="{}">{} ({})</a>',
                reverse("admin:accounts_customuser_change", args=[obj.invited_by.pk]),
                obj.invited_by.get_full_name() or obj.invited_by.username,
                obj.invited_by.email,
            )
        return "System"

    invited_by_display.short_description = "Invited By"
    invited_by_display.admin_order_field = "invited_by__email"

    # Custom method to show if invitation is expired
    def is_expired_display(self, obj):
        if obj.is_expired():
            return format_html(
                '<span style="color: red; font-weight: bold;">Expired</span>'
            )
        elif obj.status == "accepted":
            return format_html(
                '<span style="color: green; font-weight: bold;">Accepted</span>'
            )
        elif obj.status == "cancelled":
            return format_html(
                '<span style="color: orange; font-weight: bold;">Cancelled</span>'
            )
        else:
            return format_html(
                '<span style="color: blue; font-weight: bold;">Active</span>'
            )

    is_expired_display.short_description = "Status"

    # Custom fieldsets for the invitation detail/edit page
    fieldsets = (
        (
            "Invitation Details",
            {
                "fields": (
                    "email",
                    "role",
                    "tenant",
                    "message",
                    "student_class",
                    "parent_student_email",
                )
            },
        ),
        (
            "Status & Tracking",
            {
                "fields": (
                    "status",
                    "token",
                    "invited_by",
                    "created_at",
                    "expires_at",
                    "accepted_at",
                    "accepted_user",
                    "is_expired_display",
                ),
                "classes": ("collapse",),
            },
        ),
    )

    # Actions that can be performed on selected invitations
    actions = ["resend_invitations", "cancel_invitations", "extend_expiry"]

    def resend_invitations(self, request, queryset):
        pending_invitations = queryset.filter(status="pending")
        count = 0
        for invitation in pending_invitations:
            if not invitation.is_expired():
                # Reset expiration and resend
                invitation.reset_expiration()
                invitation.save()
                # TODO: Send email here
                count += 1

        self.message_user(request, f"{count} invitation(s) successfully resent.")

    resend_invitations.short_description = "Resend selected pending invitations"

    def cancel_invitations(self, request, queryset):
        updated = queryset.filter(status="pending").update(status="cancelled")
        self.message_user(request, f"{updated} invitation(s) successfully cancelled.")

    cancel_invitations.short_description = "Cancel selected pending invitations"

    def extend_expiry(self, request, queryset):
        count = 0
        for invitation in queryset.filter(status="pending"):
            invitation.reset_expiration()
            invitation.save()
            count += 1

        self.message_user(request, f"Extended expiry for {count} invitation(s).")

    extend_expiry.short_description = "Extend expiry for selected invitations"

    # Override queryset based on user permissions
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        elif (
            hasattr(request.user, "is_platform_user")
            and request.user.is_platform_user()
        ):
            return qs  # Platform users can see all invitations
        elif hasattr(request.user, "tenant") and request.user.tenant:
            return qs.filter(tenant=request.user.tenant)
        else:
            return qs.none()  # Regular users can't see invitations


# Customize admin site headers
admin.site.site_header = "School Management System Administration"
admin.site.site_title = "SMS Admin"
admin.site.index_title = "Welcome to School Management System Administration"
