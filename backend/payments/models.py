from django.db import models
from django.utils import timezone
from tenants.models import Tenant
from accounts.models import CustomUser
import uuid


class PaymentProvider(models.Model):
    """Payment providers configuration"""
    
    PROVIDER_CHOICES = [
        ("stripe", "Stripe"),
        ("paystack", "Paystack"),
        ("flutterwave", "Flutterwave"),
    ]
    
    name = models.CharField(max_length=50, choices=PROVIDER_CHOICES)
    is_active = models.BooleanField(default=True)
    public_key = models.CharField(max_length=255, blank=True)
    secret_key = models.CharField(max_length=255, blank=True)
    webhook_secret = models.CharField(max_length=255, blank=True)
    test_mode = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.name} - {'Test' if self.test_mode else 'Live'}"
    
    class Meta:
        db_table = "payments_paymentprovider"


class TenantSubscriptionPayment(models.Model):
    """Tenant subscription payment records"""
    
    PAYMENT_STATUS_CHOICES = [
        ("pending", "Pending"),
        ("processing", "Processing"),
        ("completed", "Completed"),
        ("failed", "Failed"),
        ("cancelled", "Cancelled"),
        ("refunded", "Refunded"),
    ]
    
    BILLING_CYCLE_CHOICES = [
        ("monthly", "Monthly"),
        ("termly", "Termly"),
        ("session", "Per Session"),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    subscription_plan = models.ForeignKey('tenants.SubscriptionPlan', on_delete=models.CASCADE)
    billing_cycle = models.CharField(max_length=20, choices=BILLING_CYCLE_CHOICES)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="NGN")
    status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default="pending")
    
    # Payment provider details
    payment_provider = models.ForeignKey(PaymentProvider, on_delete=models.CASCADE)
    provider_payment_id = models.CharField(max_length=255, blank=True)
    provider_reference = models.CharField(max_length=255, blank=True)
    
    # Billing period
    billing_start_date = models.DateTimeField()
    billing_end_date = models.DateTimeField()
    
    # Payment metadata
    payment_method = models.CharField(max_length=50, blank=True)
    transaction_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return f"{self.tenant.name} - {self.amount} {self.currency} ({self.status})"
    
    def is_paid(self):
        return self.status == "completed"
    
    def get_total_amount(self):
        return self.amount + self.transaction_fee + self.tax_amount
    
    class Meta:
        db_table = "payments_tenantsubscriptionpayment"


class StudentPayment(models.Model):
    """Student payment records for using the software"""
    
    PAYMENT_STATUS_CHOICES = [
        ("pending", "Pending"),
        ("processing", "Processing"),
        ("completed", "Completed"),
        ("failed", "Failed"),
        ("cancelled", "Cancelled"),
        ("refunded", "Refunded"),
    ]
    
    PAYMENT_TYPE_CHOICES = [
        ("tuition", "Tuition Fee"),
        ("library", "Library Fee"),
        ("transport", "Transport Fee"),
        ("hostel", "Hostel Fee"),
        ("other", "Other"),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE)
    student = models.ForeignKey(CustomUser, on_delete=models.CASCADE, limit_choices_to={'role': 'student'})
    payment_type = models.CharField(max_length=20, choices=PAYMENT_TYPE_CHOICES)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="NGN")
    status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default="pending")
    
    # Payment provider details
    payment_provider = models.ForeignKey(PaymentProvider, on_delete=models.CASCADE)
    provider_payment_id = models.CharField(max_length=255, blank=True)
    provider_reference = models.CharField(max_length=255, blank=True)
    
    # Payment details
    description = models.TextField(blank=True)
    academic_session = models.CharField(max_length=20, blank=True)
    academic_term = models.CharField(max_length=20, blank=True)
    
    # Payment metadata
    payment_method = models.CharField(max_length=50, blank=True)
    transaction_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tax_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    
    def __str__(self):
        return f"{self.student.get_full_name()} - {self.amount} {self.currency} ({self.status})"
    
    def is_paid(self):
        return self.status == "completed"
    
    def get_total_amount(self):
        return self.amount + self.transaction_fee + self.tax_amount
    
    class Meta:
        db_table = "payments_studentpayment"


class PaymentWebhook(models.Model):
    """Webhook events from payment providers"""
    
    WEBHOOK_STATUS_CHOICES = [
        ("pending", "Pending"),
        ("processed", "Processed"),
        ("failed", "Failed"),
    ]
    
    payment_provider = models.ForeignKey(PaymentProvider, on_delete=models.CASCADE)
    event_type = models.CharField(max_length=100)
    event_data = models.JSONField()
    status = models.CharField(max_length=20, choices=WEBHOOK_STATUS_CHOICES, default="pending")
    processed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.payment_provider.name} - {self.event_type}"
    
    class Meta:
        db_table = "payments_paymentwebhook"
