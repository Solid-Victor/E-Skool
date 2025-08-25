# accounts/platform_views.py
from rest_framework import status, generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model, authenticate
from django.utils import timezone
from .serializers import (
    PlatformUserRegistrationSerializer,
    UserSerializer,
    PlatformLoginSerializer,
)
from .permissions import IsPlatformUser, IsPlatformAdmin, IsPlatformOwner
from .models import CustomUser
from django.db import models

User = get_user_model()


class PlatformLoginView(generics.GenericAPIView):
    """
    Platform-specific login view that only allows platform users.
    """
    serializer_class = PlatformLoginSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]

        # Ensure user is a platform user
        if not user.is_platform_user():
            return Response(
                {"error": "Access denied. This login is for platform users only."},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Generate tokens
        refresh = RefreshToken.for_user(user)

        # Update last login
        user.last_login = timezone.now()
        user.save(update_fields=["last_login"])

        return Response(
            {
                "message": "Platform login successful",
                "user": UserSerializer(user).data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                },
            }
        )


class PlatformUserRegistrationView(generics.CreateAPIView):
    """
    Register new platform users (only accessible by existing platform users).
    """
    serializer_class = PlatformUserRegistrationSerializer
    permission_classes = [IsPlatformAdmin]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        return Response(
            {
                "message": "Platform user registered successfully",
                "user": UserSerializer(user).data,
            },
            status=status.HTTP_201_CREATED,
        )


class PlatformUserProfileView(generics.RetrieveUpdateAPIView):
    """
    Get and update platform user profile.
    """
    serializer_class = UserSerializer
    permission_classes = [IsPlatformUser]

    def get_object(self):
        return self.request.user


class PlatformUsersListView(generics.ListAPIView):
    """
    List all platform users (only accessible by platform admins).
    """
    serializer_class = UserSerializer
    permission_classes = [IsPlatformAdmin]

    def get_queryset(self):
        return User.objects.filter(tenant__isnull=True).order_by('-date_joined')


@api_view(["GET"])
@permission_classes([IsPlatformUser])
def platform_dashboard_data(request):
    """
    Get platform dashboard overview data.
    """
    from tenants.models import Tenant
    from payments.models import TenantSubscriptionPayment, StudentPayment
    
    # Get platform statistics
    total_tenants = Tenant.objects.count()
    active_tenants = Tenant.objects.filter(status="active").count()
    total_platform_users = User.objects.filter(tenant__isnull=True).count()
    
    # Get payment statistics
    total_revenue = TenantSubscriptionPayment.objects.filter(
        status="completed"
    ).aggregate(total=models.Sum("amount"))["total"] or 0
    
    monthly_revenue = TenantSubscriptionPayment.objects.filter(
        status="completed",
        created_at__month=timezone.now().month,
        created_at__year=timezone.now().year
    ).aggregate(total=models.Sum("amount"))["total"] or 0
    
    # Get recent activities
    recent_tenants = Tenant.objects.order_by('-created_at')[:5]
    recent_payments = TenantSubscriptionPayment.objects.filter(
        status="completed"
    ).order_by('-created_at')[:5]
    
    return Response({
        "stats": {
            "total_tenants": total_tenants,
            "active_tenants": active_tenants,
            "total_platform_users": total_platform_users,
            "total_revenue": total_revenue,
            "monthly_revenue": monthly_revenue,
        },
        "recent_tenants": [
            {
                "id": tenant.id,
                "name": tenant.name,
                "status": tenant.status,
                "created_at": tenant.created_at,
            }
            for tenant in recent_tenants
        ],
        "recent_payments": [
            {
                "id": payment.id,
                "tenant_name": payment.tenant.name,
                "amount": payment.amount,
                "status": payment.status,
                "created_at": payment.created_at,
            }
            for payment in recent_payments
        ],
    })


@api_view(["POST"])
@permission_classes([IsPlatformOwner])
def create_platform_admin(request):
    """
    Create a new platform admin (only accessible by platform owner).
    """
    serializer = PlatformUserRegistrationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    # Ensure the role is platform_admin
    user_data = serializer.validated_data
    user_data["role"] = "platform_admin"
    
    user = User.objects.create_user(
        password=user_data.pop("password"),
        **user_data
    )
    
    return Response(
        {
            "message": "Platform admin created successfully",
            "user": UserSerializer(user).data,
        },
        status=status.HTTP_201_CREATED,
    ) 