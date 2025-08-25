# platform_management/urls.py
from django.urls import path
from . import views

app_name = "platform_management"

urlpatterns = [
    # Platform overview and dashboard
    path("overview/", views.platform_overview, name="platform-overview"),
    # Tenants management
    path("tenants/", views.tenants_management, name="tenants-management"),
    # Payments overview
    path("payments/", views.payments_overview, name="payments-overview"),
    # Analytics
    path("analytics/", views.analytics_data, name="analytics-data"),
    path("revenue/", views.revenue_analytics, name="revenue-analytics"),
    # Activity feed
    path("activity/", views.activity_feed, name="activity-feed"),
    # Payment settings
    path("payment-settings/", views.payment_settings, name="payment-settings"),
    path(
        "payment-settings/<int:provider_id>/",
        views.update_payment_provider,
        name="update-payment-provider",
    ),
]
