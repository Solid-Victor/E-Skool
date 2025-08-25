from django.db import models
from .base import Tenant


class TenantFeature(models.Model):
    """Feature flags for tenants"""

    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    feature_name = models.CharField(max_length=100)
    is_enabled = models.BooleanField(default=False)
    enabled_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.tenant.name} - {self.feature_name}"

    def enable_feature(self):
        """Enable the feature and set the enabled_at timestamp"""
        from django.utils import timezone

        self.is_enabled = True
        self.enabled_at = timezone.now()
        self.save()

    def disable_feature(self):
        """Disable the feature and clear the enabled_at timestamp"""
        self.is_enabled = False
        self.enabled_at = None
        self.save()

    class Meta:
        db_table = "tenants_tenantfeature"
        unique_together = ["tenant", "feature_name"]
        ordering = ["tenant", "feature_name"]
        verbose_name = "Tenant Feature"
        verbose_name_plural = "Tenant Features"
