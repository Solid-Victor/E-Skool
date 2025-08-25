from django.db import models
from django.conf import settings  # Add this import
from django.utils import timezone
import uuid


class Tenant(models.Model):
    """Core tenant model - existing + subscription enhancements"""

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("active", "Active"),
        ("suspended", "Suspended"),
        ("rejected", "Rejected"),
    ]

    SUBSCRIPTION_STATUS_CHOICES = [
        ("trial", "Trial"),
        ("active", "Active"),
        ("expired", "Expired"),
        ("cancelled", "Cancelled"),
    ]

    # Existing fields (keep your current ones)
    name = models.CharField(max_length=200)
    subdomain = models.CharField(max_length=50, unique=True)
    domain = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")

    # School-specific fields (keep existing)
    school_type = models.CharField(max_length=50, blank=True)
    student_capacity = models.IntegerField(null=True, blank=True)
    established_year = models.IntegerField(null=True, blank=True)
    email = models.EmailField(max_length=255, blank=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.TextField(blank=True)

    # Enhanced subscription fields
    subscription_status = models.CharField(
        max_length=20, choices=SUBSCRIPTION_STATUS_CHOICES, default="trial"
    )
    trial_end_date = models.DateTimeField(null=True, blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    def is_subscription_active(self):
        """Check if tenant has active subscription - Fixed circular import"""
        # Use hasattr to avoid circular import
        if hasattr(self, "tenantsubscription"):
            subscription = self.tenantsubscription
            return (
                subscription.status == "active"
                and subscription.end_date > timezone.now()
            )
        else:
            # Fall back to trial status
            return (
                self.subscription_status == "trial"
                and self.trial_end_date
                and self.trial_end_date > timezone.now()
            )

    def get_student_limit(self):
        """Get current student limit based on subscription"""
        if hasattr(self, "tenantsubscription"):
            return self.tenantsubscription.plan.student_limit
        return 50  # Trial limit

    class Meta:
        db_table = "tenants_tenant"


class UserProfile(models.Model):
    """Extended user profile for tenant users"""

    ROLE_CHOICES = [
        ("school_admin", "School Administrator"),
        ("teacher", "Teacher"),
        ("student", "Student"),
        ("parent", "Parent/Guardian"),
    ]

    # FIXED: Use settings.AUTH_USER_MODEL instead of User
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    is_active = models.BooleanField(default=True)
    phone_number = models.CharField(max_length=20, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    profile_picture = models.ImageField(upload_to="profiles/", null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.get_full_name()} - {self.tenant.name}"

    class Meta:
        db_table = "tenants_userprofile"
