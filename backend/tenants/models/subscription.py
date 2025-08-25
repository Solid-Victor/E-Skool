from django.db import models
from django.utils import timezone
from .base import Tenant


class SubscriptionPlan(models.Model):
    """Available subscription plans - No free plans"""

    PLAN_TYPES = [
        ("basic", "Basic"),
        ("pro", "Pro"),
        ("custom", "Custom"),
        ("enterprise", "Enterprise"),
    ]

    name = models.CharField(max_length=50)
    plan_type = models.CharField(max_length=20, choices=PLAN_TYPES)
    
    # Pricing for different billing cycles
    price_monthly = models.DecimalField(max_digits=10, decimal_places=2)
    price_termly = models.DecimalField(max_digits=10, decimal_places=2)
    price_session = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Plan features
    student_limit = models.IntegerField()
    talent_pool_access = models.BooleanField(default=False)
    advanced_analytics = models.BooleanField(default=False)
    api_access = models.BooleanField(default=False)
    priority_support = models.BooleanField(default=False)
    custom_branding = models.BooleanField(default=False)
    white_label = models.BooleanField(default=False)
    dedicated_support = models.BooleanField(default=False)
    sla_guarantee = models.BooleanField(default=False)
    
    # Plan description
    description = models.TextField(blank=True)
    features_list = models.JSONField(default=list, blank=True)
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} - {self.plan_type}"

    def get_price_for_cycle(self, billing_cycle):
        """Get price for specific billing cycle"""
        if billing_cycle == "monthly":
            return self.price_monthly
        elif billing_cycle == "termly":
            return self.price_termly
        elif billing_cycle == "session":
            return self.price_session
        return self.price_monthly

    class Meta:
        db_table = "tenants_subscriptionplan"


class TenantSubscription(models.Model):
    """Tenant subscription details"""

    BILLING_CYCLES = [
        ("monthly", "Monthly"),
        ("termly", "Termly"),
        ("session", "Per Session"),
    ]

    STATUS_CHOICES = [
        ("active", "Active"),
        ("expired", "Expired"),
        ("cancelled", "Cancelled"),
        ("pending", "Pending"),
        ("past_due", "Past Due"),
    ]

    tenant = models.OneToOneField(Tenant, on_delete=models.CASCADE)
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.CASCADE)
    billing_cycle = models.CharField(max_length=20, choices=BILLING_CYCLES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    
    # Billing dates
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    next_billing_date = models.DateTimeField(null=True, blank=True)
    
    # Subscription settings
    auto_renew = models.BooleanField(default=True)
    current_student_count = models.IntegerField(default=0)
    
    # Payment integration
    stripe_subscription_id = models.CharField(max_length=100, blank=True)
    paystack_subscription_id = models.CharField(max_length=100, blank=True)
    
    # Subscription metadata
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    currency = models.CharField(max_length=3, default="NGN")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.tenant.name} - {self.plan.name} ({self.billing_cycle})"

    def is_active(self):
        return self.status == "active" and self.end_date > timezone.now()

    def is_expired(self):
        return self.end_date <= timezone.now()

    def days_until_expiry(self):
        """Return days until subscription expires"""
        if self.is_expired():
            return 0
        delta = self.end_date - timezone.now()
        return delta.days

    def can_add_students(self, count=1):
        """Check if tenant can add more students"""
        return self.current_student_count + count <= self.plan.student_limit

    class Meta:
        db_table = "tenants_tenantsubscription"
