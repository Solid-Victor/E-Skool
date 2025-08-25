from django.db import models
from django.conf import settings  # Add this import
from .base import Tenant


class Skill(models.Model):
    """Skills that can be assigned to talents"""

    CATEGORIES = [
        ("technical", "Technical"),
        ("creative", "Creative"),
        ("business", "Business"),
        ("language", "Language"),
        ("other", "Other"),
    ]

    name = models.CharField(max_length=100, unique=True)
    category = models.CharField(max_length=20, choices=CATEGORIES)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return self.name

    class Meta:
        db_table = "tenants_skill"
        ordering = ["category", "name"]


class Talent(models.Model):
    """Organizational talent records - not user accounts"""

    EXPERIENCE_LEVELS = [
        ("beginner", "Beginner (0-1 years)"),
        ("intermediate", "Intermediate (1-3 years)"),
        ("advanced", "Advanced (3-5 years)"),
        ("expert", "Expert (5+ years)"),
    ]

    STATUS_CHOICES = [
        ("active", "Active"),
        ("inactive", "Inactive"),
        ("archived", "Archived"),
    ]

    AVAILABILITY_CHOICES = [
        ("available", "Available"),
        ("busy", "Busy"),
        ("unavailable", "Unavailable"),
    ]

    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    phone_number = models.CharField(max_length=20, blank=True)
    skills = models.ManyToManyField(Skill, blank=True)
    experience_level = models.CharField(max_length=20, choices=EXPERIENCE_LEVELS)
    portfolio_url = models.URLField(blank=True)
    linkedin_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    bio = models.TextField(max_length=500, blank=True)
    hourly_rate = models.DecimalField(
        max_digits=8, decimal_places=2, null=True, blank=True
    )
    availability_status = models.CharField(
        max_length=20, choices=AVAILABILITY_CHOICES, default="available"
    )
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.00)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="active")
    notes = models.TextField(blank=True)
    # FIXED: Use settings.AUTH_USER_MODEL instead of User
    added_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name} - {self.tenant.name}"

    def get_full_name(self):
        return f"{self.first_name} {self.last_name}"

    class Meta:
        db_table = "tenants_talent"
        unique_together = ["tenant", "email"]
        ordering = ["first_name", "last_name"]


class TalentProject(models.Model):
    """Track talent assignments to projects"""

    STATUS_CHOICES = [
        ("assigned", "Assigned"),
        ("in_progress", "In Progress"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    talent = models.ForeignKey(
        Talent, on_delete=models.CASCADE, related_name="projects"
    )
    project_name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="assigned")
    # FIXED: Use settings.AUTH_USER_MODEL instead of User
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.project_name} - {self.talent.get_full_name()}"

    class Meta:
        db_table = "tenants_talentproject"
        ordering = ["-created_at"]
