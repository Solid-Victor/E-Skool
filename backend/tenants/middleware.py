# tenants/middleware.py
from django.http import Http404
from django.shortcuts import get_object_or_404
from .models import Tenant
import logging

logger = logging.getLogger(__name__)

class TenantMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Extract subdomain from host
        host = request.get_host()
        subdomain = host.split(".")[0]
        
        # Debug logging
        logger.info(f"TenantMiddleware - Host: {host}, Subdomain: {subdomain}, Path: {request.path}")

        # Skip tenant resolution for platform admin routes
        if request.path.startswith("/admin/") or request.path.startswith(
            "/api/platform/"
        ):
            request.tenant = None
            logger.info("TenantMiddleware - Skipping tenant resolution for platform routes")
        else:
            # Try to find tenant by subdomain
            try:
                tenant = Tenant.objects.get(subdomain=subdomain, status="active")
                request.tenant = tenant
                logger.info(f"TenantMiddleware - Found tenant: {tenant.name}")
            except Tenant.DoesNotExist:
                logger.warning(f"TenantMiddleware - Tenant not found for subdomain: {subdomain}")
                # For API requests, allow proceeding without tenant
                if request.path.startswith("/api/"):
                    request.tenant = None
                    logger.info("TenantMiddleware - Allowing API request without tenant")
                else:
                    raise Http404("Tenant not found")

        response = self.get_response(request)
        return response
