# accounts/models.py
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError
from tenants.models import Tenant
import secrets
from django.utils import timezone
from datetime import timedelta
import uuid


class CustomUser(AbstractUser):
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, null=True, blank=True)

    PLATFORM_ROLES = [
        ("platform_owner", "Platform Owner"),
        ("platform_admin", "Platform Admin"),
    ]

    TENANT_ROLES = [
        ("school_admin", "School Admin"),
        ("teacher", "Teacher"),
        ("student", "Student"),
        ("parent", "Parent"),
        ("accountant", "Accountant"),
    ]

    ROLE_CHOICES = PLATFORM_ROLES + TENANT_ROLES

    role = models.CharField(max_length=30, choices=ROLE_CHOICES)
    phone = models.CharField(max_length=20, blank=True, null=True)
    profile_picture = models.ImageField(upload_to="profiles/", blank=True, null=True)
    is_verified = models.BooleanField(default=False)

    # Additional fields for different user types
    employee_id = models.CharField(
        max_length=20, blank=True, null=True
    )  # For teachers/staff
    student_id = models.CharField(max_length=20, blank=True, null=True)  # For students
    parent_id = models.CharField(max_length=20, blank=True, null=True)  # For parents

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "accounts_customuser"
        constraints = [
            models.UniqueConstraint(
                fields=["email", "tenant"], name="unique_email_per_tenant"
            )
        ]

    def clean(self):
        super().clean()
        # Platform users shouldn't have tenant
        if self.role in ["platform_owner", "platform_admin"] and self.tenant:
            raise ValidationError("Platform users cannot be assigned to a tenant.")

        # Tenant users must have tenant
        if (
            self.role in ["school_admin", "teacher", "student", "parent", "accountant"]
            and not self.tenant
        ):
            raise ValidationError("Tenant users must be assigned to a tenant.")

    def is_platform_user(self):
        return self.tenant is None

    def is_tenant_user(self):
        return self.tenant is not None

    def get_tenant_role(self):
        if self.is_tenant_user():
            return self.role
        return None

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class Invitation(models.Model):
    ROLE_CHOICES = [
        ("student", "Student"),
        ("teacher", "Teacher"),
        ("parent", "Parent"),
        ("accountant", "Accountant"),
    ]

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("accepted", "Accepted"),
        ("expired", "Expired"),
        ("cancelled", "Cancelled"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    email = models.EmailField()
    role = models.CharField(max_length=30, choices=ROLE_CHOICES)

    # Invitation details
    token = models.CharField(max_length=64, unique=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")

    # Who sent the invitation
    invited_by = models.ForeignKey(
        CustomUser, on_delete=models.CASCADE, related_name="sent_invitations"
    )

    # Optional personal message
    message = models.TextField(blank=True, null=True)

    # Additional fields for different roles
    student_class = models.CharField(max_length=50, blank=True, null=True)
    parent_student_email = models.EmailField(
        blank=True, null=True
    )  # For parent invites

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    accepted_at = models.DateTimeField(null=True, blank=True)

    # User created from this invitation
    accepted_user = models.OneToOneField(
        CustomUser,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="invitation",
    )

    class Meta:
        db_table = "accounts_invitation"
        constraints = [
            models.UniqueConstraint(
                fields=["email", "tenant", "status"],
                condition=models.Q(status="pending"),
                name="unique_pending_invitation_per_tenant",
            )
        ]

    def save(self, *args, **kwargs):
        if not self.token:
            self.token = secrets.token_urlsafe(32)
        if not self.expires_at:
            self.expires_at = timezone.now() + timedelta(days=7)  # 7 days to accept
        super().save(*args, **kwargs)

    def is_expired(self):
        return timezone.now() > self.expires_at

    def is_valid(self):
        return self.status == "pending" and not self.is_expired()

    def __str__(self):
        return f"Invitation to {self.email} for {self.role} role"
