from django.urls import path
from . import views

app_name = "payments"

urlpatterns = [
    # Subscription payment endpoints
    path("subscription/initiate/", views.initiate_subscription_payment, name="initiate-subscription-payment"),
    path("subscription/<uuid:tenant_id>/", views.get_tenant_subscription, name="get-tenant-subscription"),
    path("subscription/<uuid:tenant_id>/cancel/", views.cancel_subscription, name="cancel-subscription"),
    path("subscription/<uuid:tenant_id>/update/", views.update_subscription, name="update-subscription"),
    
    # Student payment endpoints
    path("student/initiate/", views.initiate_student_payment, name="initiate-student-payment"),
    
    # General payment endpoints
    path("verify/", views.verify_payment, name="verify-payment"),
    path("plans/", views.get_subscription_plans, name="get-subscription-plans"),
    path("history/<uuid:tenant_id>/", views.get_payment_history, name="get-payment-history"),
    
    # Webhook endpoints
    path("webhook/<str:provider>/", views.PaymentWebhookView.as_view(), name="payment-webhook"),
] 