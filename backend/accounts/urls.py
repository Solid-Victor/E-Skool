# accounts/urls.py
from django.urls import path
from . import views
from . import platform_views

app_name = "accounts"

urlpatterns = [
    # Regular user registration and authentication
    path("register/", views.UserRegistrationView.as_view(), name="user-register"),
    path("login/", views.UserLoginView.as_view(), name="user-login"),
    path("profile/", views.UserProfileView.as_view(), name="user-profile"),
    path("users/", views.TenantUsersView.as_view(), name="tenant-users"),
    path("check-email/", views.check_email_exists, name="check-email"),
    # Platform-specific endpoints
    path(
        "platform/login/",
        platform_views.PlatformLoginView.as_view(),
        name="platform-login",
    ),
    path(
        "platform/register/",
        platform_views.PlatformUserRegistrationView.as_view(),
        name="platform-register",
    ),
    path(
        "platform/profile/",
        platform_views.PlatformUserProfileView.as_view(),
        name="platform-profile",
    ),
    path(
        "platform/users/",
        platform_views.PlatformUsersListView.as_view(),
        name="platform-users",
    ),
    path(
        "platform/dashboard-data/",
        platform_views.platform_dashboard_data,
        name="platform-dashboard-data",
    ),
    path(
        "platform/create-admin/",
        platform_views.create_platform_admin,
        name="create-platform-admin",
    ),
]
