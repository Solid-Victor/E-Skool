# tenants/views.py
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import get_user_model
from django.utils import timezone
from django.db import transaction
from .models import Tenant
from .serializers import (
    TenantRegistrationSerializer,
    TenantSerializer,
    TenantApprovalSerializer,
)

User = get_user_model()


class TenantRegistrationView(generics.CreateAPIView):
    serializer_class = TenantRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        
        # Provide detailed validation errors
        if not serializer.is_valid():
            return Response(
                {"error": "Validation failed", "details": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            tenant = serializer.save()

        return Response(
            {
                "message": "School registration submitted successfully",
                "tenant_id": tenant.id,
                "subdomain": tenant.subdomain,
                "status": tenant.status,
                "estimated_approval_time": "24-48 hours",
            },
            status=status.HTTP_201_CREATED,
        )


class TenantStatusView(generics.RetrieveAPIView):
    serializer_class = TenantSerializer
    permission_classes = [AllowAny]
    lookup_field = "subdomain"

    def get_queryset(self):
        return Tenant.objects.all()


class PlatformTenantListView(generics.ListAPIView):
    serializer_class = TenantSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Only platform admins can access this
        if not self.request.user.is_platform_user():
            return Tenant.objects.none()

        status_filter = self.request.query_params.get("status")
        queryset = Tenant.objects.all()

        if status_filter:
            queryset = queryset.filter(status=status_filter)

        return queryset


class TenantApprovalView(generics.UpdateAPIView):
    serializer_class = TenantApprovalSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "id"

    def get_queryset(self):
        # Only platform admins can approve
        if not self.request.user.is_platform_user():
            return Tenant.objects.none()
        return Tenant.objects.filter(status="pending")

    def update(self, request, *args, **kwargs):
        tenant = self.get_object()
        action = request.data.get("action")  # 'approve' or 'reject'

        if action == "approve":
            tenant.status = "approved"
            tenant.is_approved = True
            tenant.is_active = True
            tenant.approved_by = request.user
            tenant.approved_at = timezone.now()
            tenant.approval_notes = request.data.get("approval_notes", "")

            # Activate admin user
            admin_user = tenant.customuser_set.filter(role="school_admin").first()
            if admin_user:
                admin_user.is_active = True
                admin_user.save()

            message = "Tenant approved successfully"

        elif action == "reject":
            tenant.status = "rejected"
            tenant.rejection_reason = request.data.get("rejection_reason", "")
            message = "Tenant rejected"

        else:
            return Response(
                {"error": "Invalid action"}, status=status.HTTP_400_BAD_REQUEST
            )

        tenant.save()

        return Response({"message": message, "tenant": TenantSerializer(tenant).data})
