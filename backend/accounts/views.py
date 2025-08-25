# accounts/views.py
from django.shortcuts import render
from django.utils import timezone
from django.db import transaction
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from .serializers import (
    UserRegistrationSerializer,
    UserLoginSerializer,
    UserSerializer,
    PlatformUserRegistrationSerializer,
    InvitationSerializer,
    BulkInvitationSerializer,
    InvitationAcceptanceSerializer,
)
from .models import Invitation
from tenants.models import Tenant

User = get_user_model()


class UserRegistrationView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        # Get tenant from middleware or subdomain
        tenant = getattr(request, "tenant", None)

        if not tenant:
            return Response(
                {"error": "Tenant not found. Please access via school subdomain."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not tenant.is_active:
            return Response(
                {"error": "School is not active yet."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Set tenant for the user
        user = serializer.save(tenant=tenant)

        # Generate tokens
        refresh = RefreshToken.for_user(user)

        return Response(
            {
                "message": "User registered successfully",
                "user": UserSerializer(user).data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                },
            },
            status=status.HTTP_201_CREATED,
        )


class UserLoginView(generics.GenericAPIView):
    serializer_class = UserLoginSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]

        # For tenant users, verify they belong to the current tenant
        tenant = getattr(request, "tenant", None)
        
        # If tenant is not available from middleware, try to get it from request data
        if not tenant and user.is_tenant_user():
            subdomain = request.data.get('subdomain')
            if subdomain:
                try:
                    from tenants.models import Tenant
                    tenant = Tenant.objects.get(subdomain=subdomain, status="active")
                except Tenant.DoesNotExist:
                    return Response(
                        {"error": "Invalid subdomain or tenant not found."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

        if user.is_tenant_user():
            if not tenant:
                return Response(
                    {"error": "Please access via your school subdomain."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if user.tenant != tenant:
                return Response(
                    {"error": "Invalid credentials."},
                    status=status.HTTP_401_UNAUTHORIZED,
                )

        # Generate tokens
        refresh = RefreshToken.for_user(user)

        # Update last login
        user.last_login = timezone.now()
        user.save(update_fields=["last_login"])

        return Response(
            {
                "message": "Login successful",
                "user": UserSerializer(user).data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                },
            }
        )


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


class TenantUsersView(generics.ListAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        tenant = getattr(self.request, "tenant", None)

        # Platform users can see all users
        if user.is_platform_user():
            if tenant:
                return User.objects.filter(tenant=tenant)
            return User.objects.all()

        # Tenant admins can see users in their tenant
        if user.role == "school_admin" and user.tenant:
            return User.objects.filter(tenant=user.tenant)

        # Regular users can only see themselves
        return User.objects.filter(id=user.id)


@api_view(["GET"])
@permission_classes([AllowAny])
def check_email_exists(request):
    """
    Check if an email already exists in the system.
    This is used during registration to validate email uniqueness.
    """
    email = request.GET.get("email")
    if not email:
        return Response(
            {"error": "Email parameter is required"}, status=status.HTTP_400_BAD_REQUEST
        )

    exists = User.objects.filter(email=email).exists()
    return Response({"exists": exists})


# accounts/views.py
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
from django.contrib.auth import authenticate, login
import json


@csrf_exempt
def platform_login(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            username = data.get("username")
            password = data.get("password")

            user = authenticate(request, username=username, password=password)
            if user is not None:
                login(request, user)
                return JsonResponse(
                    {
                        "success": True,
                        "message": "Login successful",
                        "user": {
                            "id": user.id,
                            "username": user.username,
                            "email": user.email,
                        },
                    }
                )
            else:
                return JsonResponse(
                    {"success": False, "error": "Invalid credentials"}, status=401
                )

        except json.JSONDecodeError:
            return JsonResponse({"success": False, "error": "Invalid JSON"}, status=400)
        except Exception as e:
            return JsonResponse({"success": False, "error": str(e)}, status=500)

    return JsonResponse({"error": "Method not allowed"}, status=405)
