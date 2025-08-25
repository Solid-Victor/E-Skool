# tenants/serializers.py
from rest_framework import serializers
from django.contrib.auth import get_user_model
from django.utils import timezone
from tenants.models import Tenant

User = get_user_model()


class TenantRegistrationSerializer(serializers.ModelSerializer):
    admin_email = serializers.EmailField(write_only=True)
    admin_password = serializers.CharField(write_only=True, min_length=8)
    admin_first_name = serializers.CharField(write_only=True, max_length=30)
    admin_last_name = serializers.CharField(write_only=True, max_length=30)
    admin_phone = serializers.CharField(write_only=True, required=False)

    class Meta:
        model = Tenant
        fields = [
            "name",
            "subdomain",
            "email",
            "phone",
            "address",
            "school_type",
            "student_capacity",
            "established_year",
            "admin_email",
            "admin_password",
            "admin_first_name",
            "admin_last_name",
            "admin_phone",
        ]
        read_only_fields = ["status", "is_active", "is_approved"]

    def validate_admin_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return value

    def validate_subdomain(self, value):
        if Tenant.objects.filter(subdomain=value).exists():
            raise serializers.ValidationError("This subdomain is already taken.")
        return value.lower()

    def create(self, validated_data):
        # Extract admin data
        admin_data = {
            "email": validated_data.pop("admin_email"),
            "password": validated_data.pop("admin_password"),
            "first_name": validated_data.pop("admin_first_name"),
            "last_name": validated_data.pop("admin_last_name"),
            "phone": validated_data.pop("admin_phone", ""),
        }

        # Create tenant
        tenant = Tenant.objects.create(**validated_data)

        # Generate a unique username if email is already used as username
        username = admin_data["email"]
        if User.objects.filter(username=username).exists():
            # Use email prefix with tenant subdomain as username
            email_prefix = admin_data["email"].split('@')[0]
            username = f"{email_prefix}@{tenant.subdomain}"

        # Create admin user
        admin_user = User.objects.create_user(
            username=username,
            email=admin_data["email"],
            password=admin_data["password"],
            first_name=admin_data["first_name"],
            last_name=admin_data["last_name"],
            phone=admin_data.get("phone", ""),
            tenant=tenant,
            role="school_admin",
            is_active=False,  # Will be activated when tenant is approved
        )

        return tenant


class TenantSerializer(serializers.ModelSerializer):
    admin_user = serializers.SerializerMethodField()

    class Meta:
        model = Tenant
        fields = "__all__"

    def get_admin_user(self, obj):
        admin = obj.customuser_set.filter(role="school_admin").first()
        if admin:
            return {
                "id": admin.id,
                "email": admin.email,
                "first_name": admin.first_name,
                "last_name": admin.last_name,
            }
        return None


class TenantApprovalSerializer(serializers.ModelSerializer):
    approval_notes = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Tenant
        fields = ["approval_notes"]
