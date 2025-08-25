from django.contrib import admin
from .models import PaymentProvider, TenantSubscriptionPayment, StudentPayment, PaymentWebhook


@admin.register(PaymentProvider)
class PaymentProviderAdmin(admin.ModelAdmin):
    list_display = ['name', 'is_active', 'test_mode', 'created_at']
    list_filter = ['name', 'is_active', 'test_mode']
    search_fields = ['name']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Provider Information', {
            'fields': ('name', 'is_active', 'test_mode')
        }),
        ('API Keys', {
            'fields': ('public_key', 'secret_key', 'webhook_secret'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(TenantSubscriptionPayment)
class TenantSubscriptionPaymentAdmin(admin.ModelAdmin):
    list_display = ['tenant', 'subscription_plan', 'billing_cycle', 'amount', 'currency', 'status', 'created_at']
    list_filter = ['status', 'billing_cycle', 'currency', 'payment_provider', 'created_at']
    search_fields = ['tenant__name', 'subscription_plan__name', 'provider_reference']
    readonly_fields = ['id', 'created_at', 'updated_at', 'paid_at']
    
    fieldsets = (
        ('Payment Information', {
            'fields': ('tenant', 'subscription_plan', 'billing_cycle', 'amount', 'currency', 'status')
        }),
        ('Provider Details', {
            'fields': ('payment_provider', 'provider_payment_id', 'provider_reference', 'payment_method'),
            'classes': ('collapse',)
        }),
        ('Billing Period', {
            'fields': ('billing_start_date', 'billing_end_date'),
            'classes': ('collapse',)
        }),
        ('Fees', {
            'fields': ('transaction_fee', 'tax_amount'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'paid_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(StudentPayment)
class StudentPaymentAdmin(admin.ModelAdmin):
    list_display = ['student', 'tenant', 'payment_type', 'amount', 'currency', 'status', 'created_at']
    list_filter = ['status', 'payment_type', 'currency', 'payment_provider', 'created_at']
    search_fields = ['student__first_name', 'student__last_name', 'tenant__name', 'description']
    readonly_fields = ['id', 'created_at', 'updated_at', 'paid_at']
    
    fieldsets = (
        ('Payment Information', {
            'fields': ('tenant', 'student', 'payment_type', 'amount', 'currency', 'status', 'description')
        }),
        ('Academic Details', {
            'fields': ('academic_session', 'academic_term'),
            'classes': ('collapse',)
        }),
        ('Provider Details', {
            'fields': ('payment_provider', 'provider_payment_id', 'provider_reference', 'payment_method'),
            'classes': ('collapse',)
        }),
        ('Fees', {
            'fields': ('transaction_fee', 'tax_amount'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'paid_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(PaymentWebhook)
class PaymentWebhookAdmin(admin.ModelAdmin):
    list_display = ['payment_provider', 'event_type', 'status', 'created_at']
    list_filter = ['payment_provider', 'event_type', 'status', 'created_at']
    search_fields = ['payment_provider__name', 'event_type', 'error_message']
    readonly_fields = ['created_at', 'processed_at']
    
    fieldsets = (
        ('Webhook Information', {
            'fields': ('payment_provider', 'event_type', 'status')
        }),
        ('Event Data', {
            'fields': ('event_data',),
            'classes': ('collapse',)
        }),
        ('Processing', {
            'fields': ('processed_at', 'error_message'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )
