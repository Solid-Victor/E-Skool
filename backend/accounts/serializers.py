# accounts/serializers.py
from rest_framework import serializers, generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.contrib.auth import get_user_model, authenticate
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken
from .models import CustomUser, Invitation

User = get_user_model()


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "password",
            "password_confirm",
            "first_name",
            "last_name",
            "phone",
            "role",
            "employee_id",
            "student_id",
            "parent_id",
        ]

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError("Passwords do not match.")
        return attrs

    def validate_role(self, value):
        # Ensure only tenant roles can be assigned via registration
        if value not in ["teacher", "student", "parent", "accountant"]:
            raise serializers.ValidationError("Invalid role for registration.")
        return value

    def create(self, validated_data):
        validated_data.pop("password_confirm")
        password = validated_data.pop("password")

        user = User.objects.create_user(password=password, **validated_data)
        return user


class UserLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")

        if email and password:
            user = authenticate(
                request=self.context.get("request"), username=email, password=password
            )

            if not user:
                raise serializers.ValidationError("Invalid credentials.")

            if not user.is_active:
                raise serializers.ValidationError("User account is disabled.")

            attrs["user"] = user
            return attrs
        else:
            raise serializers.ValidationError("Must include email and password.")


class PlatformLoginSerializer(serializers.Serializer):
    """
    Serializer for platform-specific login.
    """
    email = serializers.EmailField()
    password = serializers.CharField()

    def validate(self, attrs):
        email = attrs.get("email")
        password = attrs.get("password")

        if email and password:
            # First, try to find the user by email
            try:
                user = User.objects.get(email=email)
                # Then authenticate with username
                user = authenticate(
                    request=self.context.get("request"), username=user.username, password=password
                )
            except User.DoesNotExist:
                user = None

            if not user:
                raise serializers.ValidationError("Invalid credentials.")

            if not user.is_active:
                raise serializers.ValidationError("User account is disabled.")

            # Ensure user is a platform user
            if not user.is_platform_user():
                raise serializers.ValidationError("Access denied. This login is for platform users only.")

            attrs["user"] = user
            return attrs
        else:
            raise serializers.ValidationError("Must include email and password.")


class UserSerializer(serializers.ModelSerializer):
    tenant_name = serializers.CharField(source="tenant.name", read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "phone",
            "role",
            "tenant",
            "tenant_name",
            "is_verified",
            "employee_id",
            "student_id",
            "parent_id",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]


class PlatformUserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for platform user registration"""

    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "password",
            "password_confirm",
            "first_name",
            "last_name",
            "phone",
            "role",
        ]

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError("Passwords do not match.")
        return attrs

    def validate_role(self, value):
        # Ensure only platform roles can be assigned
        if value not in ["platform_admin", "super_admin"]:
            raise serializers.ValidationError(
                "Invalid role for platform user registration."
            )
        return value

    def create(self, validated_data):
        validated_data.pop("password_confirm")
        password = validated_data.pop("password")

        # Set tenant to None for platform users
        validated_data["tenant"] = None
        user = User.objects.create_user(password=password, **validated_data)
        return user


class InvitationSerializer(serializers.ModelSerializer):
    invited_by_name = serializers.CharField(
        source="invited_by.get_full_name", read_only=True
    )
    tenant_name = serializers.CharField(source="tenant.name", read_only=True)

    class Meta:
        model = Invitation
        fields = [
            "id",
            "email",
            "role",
            "status",
            "message",
            "student_class",
            "parent_student_email",
            "created_at",
            "expires_at",
            "invited_by_name",
            "tenant_name",
        ]
        read_only_fields = ["id", "status", "created_at", "expires_at"]


class BulkInvitationSerializer(serializers.Serializer):
    invitations = serializers.ListField(
        child=serializers.DictField(), allow_empty=False
    )
    message = serializers.CharField(required=False, allow_blank=True)

    def validate_invitations(self, value):
        tenant = self.context.get("tenant")
        if not tenant:
            raise serializers.ValidationError("Tenant context required")

        validated_invitations = []
        emails = []

        for invite_data in value:
            email = invite_data.get("email")
            role = invite_data.get("role")

            if not email or not role:
                raise serializers.ValidationError(
                    "Each invitation must have email and role"
                )

            if email in emails:
                raise serializers.ValidationError(f"Duplicate email: {email}")

            if role not in ["student", "teacher", "parent", "accountant"]:
                raise serializers.ValidationError(f"Invalid role: {role}")

            # Check if user already exists
            if CustomUser.objects.filter(email=email, tenant=tenant).exists():
                raise serializers.ValidationError(
                    f"User with email {email} already exists"
                )

            # Check if pending invitation exists
            if Invitation.objects.filter(
                email=email, tenant=tenant, status="pending"
            ).exists():
                raise serializers.ValidationError(
                    f"Pending invitation already exists for {email}"
                )

            emails.append(email)
            validated_invitations.append(invite_data)

        return validated_invitations


class InvitationAcceptanceSerializer(serializers.Serializer):
    token = serializers.CharField()
    password = serializers.CharField(validators=[validate_password])
    password_confirm = serializers.CharField()
    first_name = serializers.CharField()
    last_name = serializers.CharField()
    phone = serializers.CharField(required=False)

    # Role-specific fields
    employee_id = serializers.CharField(required=False)
    student_id = serializers.CharField(required=False)
    parent_id = serializers.CharField(required=False)

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError("Passwords do not match.")

        # Validate token
        token = attrs.get("token")
        try:
            invitation = Invitation.objects.get(token=token)
            if not invitation.is_valid():
                if invitation.is_expired():
                    raise serializers.ValidationError("Invitation has expired.")
                else:
                    raise serializers.ValidationError("Invitation is no longer valid.")
            attrs["invitation"] = invitation
        except Invitation.DoesNotExist:
            raise serializers.ValidationError("Invalid invitation token.")

        return attrs


# View classes (these should typically be in views.py, but included here as they were in the original file)


class PlatformUserRegistrationView(generics.CreateAPIView):
    serializer_class = PlatformUserRegistrationSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        # Only existing platform users can create new platform users
        if not request.user.is_platform_user():
            return Response(
                {"error": "Only platform users can register other platform users."},
                status=status.HTTP_403_FORBIDDEN,
            )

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


class InvitationCreateView(generics.CreateAPIView):
    serializer_class = InvitationSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        # Only school admins can send invitations
        if request.user.role != "school_admin" or not request.user.tenant:
            return Response(
                {"error": "Only school administrators can send invitations."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        invitation = serializer.save(
            tenant=request.user.tenant, invited_by=request.user
        )

        # TODO: Send invitation email here

        return Response(
            {
                "message": "Invitation sent successfully",
                "invitation": InvitationSerializer(invitation).data,
            },
            status=status.HTTP_201_CREATED,
        )


class BulkInvitationCreateView(generics.CreateAPIView):
    serializer_class = BulkInvitationSerializer
    permission_classes = [IsAuthenticated]

    def create(self, request, *args, **kwargs):
        if request.user.role != "school_admin" or not request.user.tenant:
            return Response(
                {"error": "Only school administrators can send invitations."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = self.get_serializer(
            data=request.data, context={"tenant": request.user.tenant}
        )
        serializer.is_valid(raise_exception=True)

        invitations_data = serializer.validated_data["invitations"]
        message = serializer.validated_data.get("message", "")

        created_invitations = []

        with transaction.atomic():
            for invite_data in invitations_data:
                invitation = Invitation.objects.create(
                    tenant=request.user.tenant,
                    invited_by=request.user,
                    email=invite_data["email"],
                    role=invite_data["role"],
                    message=message,
                    student_class=invite_data.get("student_class", ""),
                    parent_student_email=invite_data.get("parent_student_email", ""),
                )
                created_invitations.append(invitation)

        # TODO: Send bulk invitation emails here

        return Response(
            {
                "message": f"{len(created_invitations)} invitations sent successfully",
                "invitations": InvitationSerializer(
                    created_invitations, many=True
                ).data,
            },
            status=status.HTTP_201_CREATED,
        )


class InvitationListView(generics.ListAPIView):
    serializer_class = InvitationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.is_platform_user():
            # Platform users can see all invitations
            return Invitation.objects.all()
        elif user.role == "school_admin" and user.tenant:
            # School admins can see their tenant's invitations
            return Invitation.objects.filter(tenant=user.tenant)
        else:
            # Other users can't see invitations
            return Invitation.objects.none()


class InvitationAcceptView(generics.CreateAPIView):
    serializer_class = InvitationAcceptanceSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        invitation = serializer.validated_data["invitation"]

        with transaction.atomic():
            # Create user
            user_data = {
                "username": invitation.email,
                "email": invitation.email,
                "first_name": serializer.validated_data["first_name"],
                "last_name": serializer.validated_data["last_name"],
                "phone": serializer.validated_data.get("phone", ""),
                "role": invitation.role,
                "tenant": invitation.tenant,
                "is_active": True,
            }

            # Add role-specific fields
            if invitation.role == "teacher":
                user_data["employee_id"] = serializer.validated_data.get(
                    "employee_id", ""
                )
            elif invitation.role == "student":
                user_data["student_id"] = serializer.validated_data.get(
                    "student_id", ""
                )
            elif invitation.role == "parent":
                user_data["parent_id"] = serializer.validated_data.get("parent_id", "")

            user = User.objects.create_user(
                password=serializer.validated_data["password"], **user_data
            )

            # Update invitation
            invitation.status = "accepted"
            invitation.accepted_at = timezone.now()
            invitation.accepted_user = user
            invitation.save()

        # Generate tokens
        refresh = RefreshToken.for_user(user)

        return Response(
            {
                "message": "Invitation accepted successfully",
                "user": UserSerializer(user).data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                },
            },
            status=status.HTTP_201_CREATED,
        )
