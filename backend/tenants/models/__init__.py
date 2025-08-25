# Import all models to make them available when importing from tenants.models
from .base import Tenant, UserProfile
from .subscription import SubscriptionPlan, TenantSubscription
from .tenant import Skill, Talent, TalentProject
from .invitation import StudentInvitation, BulkInvitationJob
from .feature import TenantFeature


# Helper function
def tenant_has_feature(tenant, feature_name):
    """Check if tenant has a specific feature enabled"""
    try:
        feature = TenantFeature.objects.get(tenant=tenant, feature_name=feature_name)
        return feature.is_enabled
    except TenantFeature.DoesNotExist:
        return False


# Make everything available at package level
__all__ = [
    "Tenant",
    "UserProfile",
    "SubscriptionPlan",
    "TenantSubscription",
    "Skill",
    "Talent",
    "TalentProject",
    "StudentInvitation",
    "BulkInvitationJob",
    "TenantFeature",
    "tenant_has_feature",
]
