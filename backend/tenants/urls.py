# tenants/urls.py
from django.urls import path
from django.http import JsonResponse
from . import views

app_name = "tenants"


def tenants_home(request):
    return JsonResponse(
        {
            "message": "Welcome to the Tenants API",
            "routes": [
                "/api/tenants/register/",
                "/api/tenants/status/<subdomain>/",
                "/api/tenants/list/",
                "/api/tenants/approve/<uuid>/",
            ],
        }
    )


urlpatterns = [
    path("", tenants_home, name="tenants-home"),
    path("register/", views.TenantRegistrationView.as_view(), name="tenant-register"),
    path(
        "status/<str:subdomain>/",
        views.TenantStatusView.as_view(),
        name="tenant-status",
    ),
    path("list/", views.PlatformTenantListView.as_view(), name="tenant-list"),
    path(
        "approve/<uuid:id>/", views.TenantApprovalView.as_view(), name="tenant-approve"
    ),
]
