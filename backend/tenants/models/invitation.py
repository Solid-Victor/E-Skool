from django.db import models
from django.conf import settings  # Add this import
from .base import Tenant
import uuid


class StudentInvitation(models.Model):
    """Individual student invitations"""

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("sent", "Sent"),
        ("accepted", "Accepted"),
        ("expired", "Expired"),
    ]

    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    email = models.EmailField()
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    student_id = models.CharField(max_length=50, blank=True)
    class_year = models.CharField(max_length=20, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    invitation_token = models.UUIDField(default=uuid.uuid4, unique=True)
    # FIXED: Use settings.AUTH_USER_MODEL instead of User
    invited_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    sent_at = models.DateTimeField(null=True, blank=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name} - {self.tenant.name}"

    class Meta:
        db_table = "tenants_studentinvitation"
        unique_together = ["tenant", "email"]


class BulkInvitationJob(models.Model):
    """Track bulk invitation operations"""

    STATUS_CHOICES = [
        ("processing", "Processing"),
        ("completed", "Completed"),
        ("failed", "Failed"),
    ]

    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    # FIXED: Use settings.AUTH_USER_MODEL instead of User
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    total_invitations = models.IntegerField()
    successful_invitations = models.IntegerField(default=0)
    failed_invitations = models.IntegerField(default=0)
    status = models.CharField(
        max_length=20, choices=STATUS_CHOICES, default="processing"
    )
    file_path = models.CharField(max_length=500, blank=True)
    error_log = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Bulk Job {self.id} - {self.tenant.name}"

    class Meta:
        db_table = "tenants_bulkinvitationjob"
