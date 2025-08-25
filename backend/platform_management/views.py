# platform_management/views.py
from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import datetime, timedelta
from accounts.permissions import IsPlatformUser, IsPlatformAdmin
from tenants.models import Tenant
from payments.models import TenantSubscriptionPayment, StudentPayment, PaymentProvider
from accounts.models import CustomUser


@api_view(["GET"])
@permission_classes([IsPlatformUser])
def platform_overview(request):
    """
    Get platform overview statistics.
    """
    # Get basic stats
    total_tenants = Tenant.objects.count()
    active_tenants = Tenant.objects.filter(status="active").count()
    pending_tenants = Tenant.objects.filter(status="pending").count()
    suspended_tenants = Tenant.objects.filter(status="suspended").count()
    
    # Get revenue stats
    total_revenue = TenantSubscriptionPayment.objects.filter(
        status="completed"
    ).aggregate(total=Sum("amount"))["total"] or 0
    
    monthly_revenue = TenantSubscriptionPayment.objects.filter(
        status="completed",
        created_at__month=timezone.now().month,
        created_at__year=timezone.now().year
    ).aggregate(total=Sum("amount"))["total"] or 0
    
    # Get recent activities
    recent_tenants = Tenant.objects.order_by('-created_at')[:5]
    recent_payments = TenantSubscriptionPayment.objects.filter(
        status="completed"
    ).order_by('-created_at')[:5]
    
    return Response({
        "stats": {
            "total_tenants": total_tenants,
            "active_tenants": active_tenants,
            "pending_tenants": pending_tenants,
            "suspended_tenants": suspended_tenants,
            "total_revenue": total_revenue,
            "monthly_revenue": monthly_revenue,
        },
        "recent_tenants": [
            {
                "id": str(tenant.id),
                "name": tenant.name,
                "status": tenant.status,
                "created_at": tenant.created_at,
                "subscription_status": getattr(tenant.tenantsubscription, 'status', 'none') if hasattr(tenant, 'tenantsubscription') else 'none',
            }
            for tenant in recent_tenants
        ],
        "recent_payments": [
            {
                "id": str(payment.id),
                "tenant_name": payment.tenant.name,
                "amount": payment.amount,
                "status": payment.status,
                "created_at": payment.created_at,
                "payment_provider": payment.payment_provider.name if payment.payment_provider else None,
            }
            for payment in recent_payments
        ],
    })


@api_view(["GET"])
@permission_classes([IsPlatformUser])
def tenants_management(request):
    """
    Get tenants management data with filtering and pagination.
    """
    from django.core.paginator import Paginator
    
    # Get query parameters
    search = request.GET.get('search', '')
    status_filter = request.GET.get('status', 'all')
    page = int(request.GET.get('page', 1))
    page_size = int(request.GET.get('page_size', 10))
    
    # Filter tenants
    tenants = Tenant.objects.all()
    
    if search:
        tenants = tenants.filter(
            Q(name__icontains=search) |
            Q(subdomain__icontains=search) |
            Q(email__icontains=search)
        )
    
    if status_filter != 'all':
        tenants = tenants.filter(status=status_filter)
    
    # Paginate results
    paginator = Paginator(tenants, page_size)
    tenants_page = paginator.get_page(page)
    
    # Get summary stats
    total_tenants = tenants.count()
    active_tenants = tenants.filter(status="active").count()
    total_revenue = TenantSubscriptionPayment.objects.filter(
        tenant__in=tenants,
        status="completed"
    ).aggregate(total=Sum("amount"))["total"] or 0
    
    return Response({
        "tenants": [
            {
                "id": str(tenant.id),
                "name": tenant.name,
                "subdomain": tenant.subdomain,
                "email": tenant.email,
                "status": tenant.status,
                "created_at": tenant.created_at,
                "subscription_status": getattr(tenant.tenantsubscription, 'status', 'none') if hasattr(tenant, 'tenantsubscription') else 'none',
                "subscription_plan": getattr(tenant.tenantsubscription.plan, 'plan_type', 'none') if hasattr(tenant, 'tenantsubscription') else 'none',
                "student_count": getattr(tenant, 'student_count', 0),
                "total_revenue": TenantSubscriptionPayment.objects.filter(
                    tenant=tenant,
                    status="completed"
                ).aggregate(total=Sum("amount"))["total"] or 0,
            }
            for tenant in tenants_page
        ],
        "pagination": {
            "current_page": page,
            "total_pages": paginator.num_pages,
            "total_count": total_tenants,
            "has_next": tenants_page.has_next(),
            "has_previous": tenants_page.has_previous(),
        },
        "summary": {
            "total_tenants": total_tenants,
            "active_tenants": active_tenants,
            "total_revenue": total_revenue,
        },
    })


@api_view(["GET"])
@permission_classes([IsPlatformUser])
def payments_overview(request):
    """
    Get payments overview data.
    """
    # Get payment statistics
    total_payments = TenantSubscriptionPayment.objects.count()
    completed_payments = TenantSubscriptionPayment.objects.filter(status="completed").count()
    pending_payments = TenantSubscriptionPayment.objects.filter(status="pending").count()
    failed_payments = TenantSubscriptionPayment.objects.filter(status="failed").count()
    
    # Get revenue by period
    current_month = timezone.now().month
    current_year = timezone.now().year
    
    monthly_revenue = TenantSubscriptionPayment.objects.filter(
        status="completed",
        created_at__month=current_month,
        created_at__year=current_year
    ).aggregate(total=Sum("amount"))["total"] or 0
    
    # Get payments by provider
    payments_by_provider = TenantSubscriptionPayment.objects.filter(
        status="completed"
    ).values('payment_provider__name').annotate(
        total_amount=Sum('amount'),
        count=Count('id')
    )
    
    # Get recent payments
    recent_payments = TenantSubscriptionPayment.objects.order_by('-created_at')[:10]
    
    return Response({
        "stats": {
            "total_payments": total_payments,
            "completed_payments": completed_payments,
            "pending_payments": pending_payments,
            "failed_payments": failed_payments,
            "monthly_revenue": monthly_revenue,
            "success_rate": (completed_payments / total_payments * 100) if total_payments > 0 else 0,
        },
        "payments_by_provider": [
            {
                "provider": item["payment_provider__name"],
                "total_amount": item["total_amount"],
                "count": item["count"],
            }
            for item in payments_by_provider
        ],
        "recent_payments": [
            {
                "id": str(payment.id),
                "tenant_name": payment.tenant.name,
                "amount": payment.amount,
                "status": payment.status,
                "payment_provider": payment.payment_provider.name if payment.payment_provider else None,
                "created_at": payment.created_at,
            }
            for payment in recent_payments
        ],
    })


@api_view(["GET"])
@permission_classes([IsPlatformUser])
def analytics_data(request):
    """
    Get analytics data for charts and insights.
    """
    # Get revenue growth over the last 12 months
    revenue_data = []
    for i in range(12):
        date = timezone.now() - timedelta(days=30*i)
        month_revenue = TenantSubscriptionPayment.objects.filter(
            status="completed",
            created_at__month=date.month,
            created_at__year=date.year
        ).aggregate(total=Sum("amount"))["total"] or 0
        
        revenue_data.append({
            "month": date.strftime("%B %Y"),
            "revenue": month_revenue,
        })
    
    # Get tenant growth
    tenant_growth = []
    for i in range(12):
        date = timezone.now() - timedelta(days=30*i)
        new_tenants = Tenant.objects.filter(
            created_at__month=date.month,
            created_at__year=date.year
        ).count()
        
        tenant_growth.append({
            "month": date.strftime("%B %Y"),
            "new_tenants": new_tenants,
        })
    
    # Get top performing tenants
    top_tenants = TenantSubscriptionPayment.objects.filter(
        status="completed"
    ).values('tenant__name').annotate(
        total_revenue=Sum('amount'),
        payment_count=Count('id')
    ).order_by('-total_revenue')[:10]
    
    return Response({
        "revenue_growth": revenue_data,
        "tenant_growth": tenant_growth,
        "top_tenants": [
            {
                "tenant_name": item["tenant__name"],
                "total_revenue": item["total_revenue"],
                "payment_count": item["payment_count"],
            }
            for item in top_tenants
        ],
    })


@api_view(["GET"])
@permission_classes([IsPlatformUser])
def revenue_analytics(request):
    """
    Get detailed revenue analytics.
    """
    # Get revenue by plan type
    revenue_by_plan = TenantSubscriptionPayment.objects.filter(
        status="completed"
    ).values('subscription__plan__plan_type').annotate(
        total_revenue=Sum('amount'),
        count=Count('id')
    )
    
    # Get revenue by billing cycle
    revenue_by_cycle = TenantSubscriptionPayment.objects.filter(
        status="completed"
    ).values('subscription__billing_cycle').annotate(
        total_revenue=Sum('amount'),
        count=Count('id')
    )
    
    # Get monthly breakdown
    monthly_breakdown = []
    for i in range(6):
        date = timezone.now() - timedelta(days=30*i)
        month_revenue = TenantSubscriptionPayment.objects.filter(
            status="completed",
            created_at__month=date.month,
            created_at__year=date.year
        ).aggregate(total=Sum("amount"))["total"] or 0
        
        month_tenants = Tenant.objects.filter(
            created_at__month=date.month,
            created_at__year=date.year
        ).count()
        
        monthly_breakdown.append({
            "month": date.strftime("%B %Y"),
            "revenue": month_revenue,
            "new_tenants": month_tenants,
        })
    
    return Response({
        "revenue_by_plan": [
            {
                "plan_type": item["subscription__plan__plan_type"],
                "total_revenue": item["total_revenue"],
                "count": item["count"],
            }
            for item in revenue_by_plan
        ],
        "revenue_by_cycle": [
            {
                "billing_cycle": item["subscription__billing_cycle"],
                "total_revenue": item["total_revenue"],
                "count": item["count"],
            }
            for item in revenue_by_cycle
        ],
        "monthly_breakdown": monthly_breakdown,
    })


@api_view(["GET"])
@permission_classes([IsPlatformUser])
def activity_feed(request):
    """
    Get platform activity feed.
    """
    # Get recent activities (payments, tenant registrations, etc.)
    activities = []
    
    # Add payment activities
    recent_payments = TenantSubscriptionPayment.objects.order_by('-created_at')[:20]
    for payment in recent_payments:
        activities.append({
            "type": "payment",
            "action": f"Payment of {payment.amount} from {payment.tenant.name}",
            "status": payment.status,
            "timestamp": payment.created_at,
            "amount": payment.amount,
        })
    
    # Add tenant activities
    recent_tenants = Tenant.objects.order_by('-created_at')[:20]
    for tenant in recent_tenants:
        activities.append({
            "type": "tenant",
            "action": f"New tenant registered: {tenant.name}",
            "status": tenant.status,
            "timestamp": tenant.created_at,
        })
    
    # Sort by timestamp
    activities.sort(key=lambda x: x["timestamp"], reverse=True)
    
    return Response({
        "activities": activities[:50],  # Limit to 50 most recent
    })


@api_view(["GET"])
@permission_classes([IsPlatformAdmin])
def payment_settings(request):
    """
    Get payment provider settings.
    """
    providers = PaymentProvider.objects.all()
    
    return Response({
        "providers": [
            {
                "id": provider.id,
                "name": provider.name,
                "is_active": provider.is_active,
                "test_mode": provider.test_mode,
                "public_key": provider.public_key[:10] + "..." if provider.public_key else None,
                "webhook_secret": "***" if provider.webhook_secret else None,
            }
            for provider in providers
        ],
    })


@api_view(["PUT"])
@permission_classes([IsPlatformAdmin])
def update_payment_provider(request, provider_id):
    """
    Update payment provider settings.
    """
    try:
        provider = PaymentProvider.objects.get(id=provider_id)
    except PaymentProvider.DoesNotExist:
        return Response(
            {"error": "Payment provider not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Update provider fields
    for field in ['is_active', 'test_mode', 'public_key', 'secret_key', 'webhook_secret']:
        if field in request.data:
            setattr(provider, field, request.data[field])
    
    provider.save()
    
    return Response({
        "message": "Payment provider updated successfully",
        "provider": {
            "id": provider.id,
            "name": provider.name,
            "is_active": provider.is_active,
            "test_mode": provider.test_mode,
        },
    })
