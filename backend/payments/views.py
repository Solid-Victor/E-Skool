from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views import View
from django.shortcuts import get_object_or_404
from django.conf import settings
import json
import logging

from .models import (
    PaymentProvider,
    TenantSubscriptionPayment,
    StudentPayment,
)
from .services import PaymentService
from tenants.models import Tenant, SubscriptionPlan, TenantSubscription
from accounts.models import CustomUser

logger = logging.getLogger(__name__)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def initiate_subscription_payment(request):
    """Initiate tenant subscription payment"""
    try:
        data = request.data
        tenant_id = data.get('tenant_id')
        plan_id = data.get('plan_id')
        billing_cycle = data.get('billing_cycle', 'monthly')
        provider = data.get('provider', 'paystack')
        
        # Validate inputs
        if not all([tenant_id, plan_id]):
            return Response({
                'success': False,
                'error': 'Missing required fields: tenant_id, plan_id'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Get objects
        tenant = get_object_or_404(Tenant, id=tenant_id)
        plan = get_object_or_404(SubscriptionPlan, id=plan_id, is_active=True)
        
        # Get amount for billing cycle
        amount = plan.get_price_for_cycle(billing_cycle)
        
        # Initialize payment service
        payment_service = PaymentService(provider)
        
        # Create payment
        result = payment_service.create_tenant_subscription_payment(
            tenant=tenant,
            plan=plan,
            billing_cycle=billing_cycle,
            amount=amount
        )
        
        if result['success']:
            return Response({
                'success': True,
                'data': result,
                'message': 'Payment initiated successfully'
            })
        else:
            return Response({
                'success': False,
                'error': result.get('error', 'Payment initiation failed')
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        logger.error(f"Error initiating subscription payment: {str(e)}")
        return Response({
            'success': False,
            'error': 'Internal server error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def initiate_student_payment(request):
    """Initiate student payment"""
    try:
        data = request.data
        tenant_id = data.get('tenant_id')
        student_id = data.get('student_id')
        payment_type = data.get('payment_type')
        amount = data.get('amount')
        description = data.get('description', '')
        provider = data.get('provider', 'paystack')
        
        # Validate inputs
        if not all([tenant_id, student_id, payment_type, amount]):
            return Response({
                'success': False,
                'error': 'Missing required fields: tenant_id, student_id, payment_type, amount'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Get objects
        tenant = get_object_or_404(Tenant, id=tenant_id)
        student = get_object_or_404(CustomUser, id=student_id, role='student')
        
        # Initialize payment service
        payment_service = PaymentService(provider)
        
        # Create payment
        result = payment_service.create_student_payment(
            tenant=tenant,
            student=student,
            payment_type=payment_type,
            amount=amount,
            description=description
        )
        
        if result['success']:
            return Response({
                'success': True,
                'data': result,
                'message': 'Student payment initiated successfully'
            })
        else:
            return Response({
                'success': False,
                'error': result.get('error', 'Payment initiation failed')
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        logger.error(f"Error initiating student payment: {str(e)}")
        return Response({
            'success': False,
            'error': 'Internal server error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def verify_payment(request):
    """Verify payment status"""
    try:
        reference = request.GET.get('reference')
        provider = request.GET.get('provider', 'paystack')
        
        if not reference:
            return Response({
                'success': False,
                'error': 'Reference is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Initialize payment service
        payment_service = PaymentService(provider)
        
        # Verify payment
        result = payment_service.verify_payment(reference)
        
        if result['success']:
            return Response({
                'success': True,
                'data': result,
                'message': 'Payment verified successfully'
            })
        else:
            return Response({
                'success': False,
                'error': result.get('error', 'Payment verification failed')
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        logger.error(f"Error verifying payment: {str(e)}")
        return Response({
            'success': False,
            'error': 'Internal server error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_subscription_plans(request):
    """Get available subscription plans"""
    try:
        plans = SubscriptionPlan.objects.filter(is_active=True)
        
        plans_data = []
        for plan in plans:
            plans_data.append({
                'id': plan.id,
                'name': plan.name,
                'plan_type': plan.plan_type,
                'description': plan.description,
                'price_monthly': float(plan.price_monthly),
                'price_termly': float(plan.price_termly),
                'price_session': float(plan.price_session),
                'student_limit': plan.student_limit,
                'features': {
                    'talent_pool_access': plan.talent_pool_access,
                    'advanced_analytics': plan.advanced_analytics,
                    'api_access': plan.api_access,
                    'priority_support': plan.priority_support,
                    'custom_branding': plan.custom_branding,
                    'white_label': plan.white_label,
                    'dedicated_support': plan.dedicated_support,
                    'sla_guarantee': plan.sla_guarantee,
                },
                'features_list': plan.features_list,
            })
        
        return Response({
            'success': True,
            'data': plans_data
        })
        
    except Exception as e:
        logger.error(f"Error getting subscription plans: {str(e)}")
        return Response({
            'success': False,
            'error': 'Internal server error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_tenant_subscription(request, tenant_id):
    """Get tenant subscription details"""
    try:
        tenant = get_object_or_404(Tenant, id=tenant_id)
        
        try:
            subscription = TenantSubscription.objects.get(tenant=tenant)
            subscription_data = {
                'id': subscription.id,
                'plan': {
                    'id': subscription.plan.id,
                    'name': subscription.plan.name,
                    'plan_type': subscription.plan.plan_type,
                },
                'billing_cycle': subscription.billing_cycle,
                'status': subscription.status,
                'start_date': subscription.start_date,
                'end_date': subscription.end_date,
                'next_billing_date': subscription.next_billing_date,
                'auto_renew': subscription.auto_renew,
                'current_student_count': subscription.current_student_count,
                'amount_paid': float(subscription.amount_paid),
                'currency': subscription.currency,
                'is_active': subscription.is_active(),
                'days_until_expiry': subscription.days_until_expiry(),
            }
        except TenantSubscription.DoesNotExist:
            subscription_data = None
        
        return Response({
            'success': True,
            'data': subscription_data
        })
        
    except Exception as e:
        logger.error(f"Error getting tenant subscription: {str(e)}")
        return Response({
            'success': False,
            'error': 'Internal server error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_payment_history(request, tenant_id):
    """Get payment history for tenant"""
    try:
        tenant = get_object_or_404(Tenant, id=tenant_id)
        
        # Get subscription payments
        subscription_payments = TenantSubscriptionPayment.objects.filter(
            tenant=tenant
        ).order_by('-created_at')
        
        # Get student payments
        student_payments = StudentPayment.objects.filter(
            tenant=tenant
        ).order_by('-created_at')
        
        subscription_data = []
        for payment in subscription_payments:
            subscription_data.append({
                'id': str(payment.id),
                'type': 'subscription',
                'plan_name': payment.subscription_plan.name,
                'billing_cycle': payment.billing_cycle,
                'amount': float(payment.amount),
                'currency': payment.currency,
                'status': payment.status,
                'created_at': payment.created_at,
                'paid_at': payment.paid_at,
                'provider': payment.payment_provider.name,
            })
        
        student_data = []
        for payment in student_payments:
            student_data.append({
                'id': str(payment.id),
                'type': 'student',
                'student_name': payment.student.get_full_name(),
                'payment_type': payment.payment_type,
                'amount': float(payment.amount),
                'currency': payment.currency,
                'status': payment.status,
                'description': payment.description,
                'created_at': payment.created_at,
                'paid_at': payment.paid_at,
                'provider': payment.payment_provider.name,
            })
        
        return Response({
            'success': True,
            'data': {
                'subscription_payments': subscription_data,
                'student_payments': student_data,
            }
        })
        
    except Exception as e:
        logger.error(f"Error getting payment history: {str(e)}")
        return Response({
            'success': False,
            'error': 'Internal server error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@method_decorator(csrf_exempt, name='dispatch')
class PaymentWebhookView(View):
    """Handle payment webhooks"""
    
    def post(self, request, provider):
        try:
            # Get the raw payload
            payload = request.body.decode('utf-8')
            signature = request.headers.get('X-Paystack-Signature', '')
            
            if provider == 'stripe':
                signature = request.headers.get('Stripe-Signature', '')
            elif provider == 'flutterwave':
                signature = request.headers.get('Flutterwave-Signature', '')
            
            # Initialize payment service
            payment_service = PaymentService(provider)
            
            # Handle webhook
            result = payment_service.handle_webhook(payload, signature)
            
            if result['success']:
                return JsonResponse({'status': 'success'})
            else:
                logger.error(f"Webhook processing failed: {result.get('error')}")
                return JsonResponse({'status': 'error'}, status=400)
                
        except Exception as e:
            logger.error(f"Error processing webhook: {str(e)}")
            return JsonResponse({'status': 'error'}, status=500)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_subscription(request, tenant_id):
    """Cancel tenant subscription"""
    try:
        tenant = get_object_or_404(Tenant, id=tenant_id)
        
        try:
            subscription = TenantSubscription.objects.get(tenant=tenant)
            subscription.status = 'cancelled'
            subscription.auto_renew = False
            subscription.save()
            
            return Response({
                'success': True,
                'message': 'Subscription cancelled successfully'
            })
            
        except TenantSubscription.DoesNotExist:
            return Response({
                'success': False,
                'error': 'No active subscription found'
            }, status=status.HTTP_404_NOT_FOUND)
            
    except Exception as e:
        logger.error(f"Error cancelling subscription: {str(e)}")
        return Response({
            'success': False,
            'error': 'Internal server error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_subscription(request, tenant_id):
    """Update tenant subscription"""
    try:
        data = request.data
        plan_id = data.get('plan_id')
        billing_cycle = data.get('billing_cycle')
        
        tenant = get_object_or_404(Tenant, id=tenant_id)
        plan = get_object_or_404(SubscriptionPlan, id=plan_id, is_active=True)
        
        try:
            subscription = TenantSubscription.objects.get(tenant=tenant)
            subscription.plan = plan
            if billing_cycle:
                subscription.billing_cycle = billing_cycle
            subscription.save()
            
            return Response({
                'success': True,
                'message': 'Subscription updated successfully'
            })
            
        except TenantSubscription.DoesNotExist:
            return Response({
                'success': False,
                'error': 'No active subscription found'
            }, status=status.HTTP_404_NOT_FOUND)
            
    except Exception as e:
        logger.error(f"Error updating subscription: {str(e)}")
        return Response({
            'success': False,
            'error': 'Internal server error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
