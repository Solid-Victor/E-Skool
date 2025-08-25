import stripe
import requests
import json
from decimal import Decimal
from django.conf import settings
from django.utils import timezone
from datetime import datetime, timedelta
from .models import (
    PaymentProvider,
    TenantSubscriptionPayment,
    StudentPayment,
    PaymentWebhook,
)
from tenants.models import SubscriptionPlan, TenantSubscription


class PaymentService:
    """Unified payment service for multiple providers"""
    
    def __init__(self, provider_name="paystack"):
        self.provider = PaymentProvider.objects.get(name=provider_name, is_active=True)
        self.provider_name = provider_name
        
        if provider_name == "stripe":
            stripe.api_key = self.provider.secret_key
        elif provider_name == "paystack":
            self.base_url = "https://api.paystack.co" if not self.provider.test_mode else "https://api.paystack.co"
        elif provider_name == "flutterwave":
            self.base_url = "https://api.flutterwave.com/v3"
    
    def _get_headers(self):
        """Get headers for API requests"""
        if self.provider_name == "paystack":
            return {
                "Authorization": f"Bearer {self.provider.secret_key}",
                "Content-Type": "application/json"
            }
        elif self.provider_name == "flutterwave":
            return {
                "Authorization": f"Bearer {self.provider.secret_key}",
                "Content-Type": "application/json"
            }
        return {}
    
    def create_tenant_subscription_payment(self, tenant, plan, billing_cycle, amount):
        """Create a tenant subscription payment"""
        payment = TenantSubscriptionPayment.objects.create(
            tenant=tenant,
            subscription_plan=plan,
            billing_cycle=billing_cycle,
            amount=amount,
            payment_provider=self.provider,
            billing_start_date=timezone.now(),
            billing_end_date=self._calculate_end_date(billing_cycle),
        )
        
        return self._initiate_payment(payment)
    
    def create_student_payment(self, tenant, student, payment_type, amount, description=""):
        """Create a student payment"""
        payment = StudentPayment.objects.create(
            tenant=tenant,
            student=student,
            payment_type=payment_type,
            amount=amount,
            description=description,
            payment_provider=self.provider,
        )
        
        return self._initiate_payment(payment)
    
    def _initiate_payment(self, payment):
        """Initiate payment based on provider"""
        if self.provider_name == "paystack":
            return self._initiate_paystack_payment(payment)
        elif self.provider_name == "stripe":
            return self._initiate_stripe_payment(payment)
        elif self.provider_name == "flutterwave":
            return self._initiate_flutterwave_payment(payment)
    
    def _initiate_paystack_payment(self, payment):
        """Initiate Paystack payment"""
        payload = {
            "amount": int(payment.amount * 100),  # Convert to kobo
            "email": payment.tenant.email if hasattr(payment, 'tenant') else payment.student.email,
            "currency": payment.currency,
            "reference": str(payment.id),
            "callback_url": f"{settings.BASE_URL}/api/payments/verify/",
            "metadata": {
                "payment_id": str(payment.id),
                "payment_type": "subscription" if hasattr(payment, 'subscription_plan') else "student",
                "tenant_id": str(payment.tenant.id),
            }
        }
        
        if hasattr(payment, 'student'):
            payload["metadata"]["student_id"] = str(payment.student.id)
        
        response = requests.post(
            f"{self.base_url}/transaction/initialize",
            headers=self._get_headers(),
            json=payload
        )
        
        if response.status_code == 200:
            data = response.json()
            payment.provider_reference = data["data"]["reference"]
            payment.save()
            return {
                "success": True,
                "authorization_url": data["data"]["authorization_url"],
                "reference": data["data"]["reference"],
                "payment_id": str(payment.id)
            }
        
        return {"success": False, "error": "Failed to initialize payment"}
    
    def _initiate_stripe_payment(self, payment):
        """Initiate Stripe payment"""
        try:
            if hasattr(payment, 'subscription_plan'):
                # Create subscription
                customer = stripe.Customer.create(
                    email=payment.tenant.email,
                    metadata={"tenant_id": str(payment.tenant.id)}
                )
                
                subscription = stripe.Subscription.create(
                    customer=customer.id,
                    items=[{"price": self._get_stripe_price_id(payment.subscription_plan, payment.billing_cycle)}],
                    metadata={"payment_id": str(payment.id)}
                )
                
                payment.provider_payment_id = subscription.id
                payment.save()
                
                return {
                    "success": True,
                    "subscription_id": subscription.id,
                    "payment_id": str(payment.id)
                }
            else:
                # Create one-time payment
                session = stripe.checkout.Session.create(
                    payment_method_types=['card'],
                    line_items=[{
                        'price_data': {
                            'currency': payment.currency.lower(),
                            'product_data': {
                                'name': f"Student Payment - {payment.payment_type}",
                            },
                            'unit_amount': int(payment.amount * 100),
                        },
                        'quantity': 1,
                    }],
                    mode='payment',
                    success_url=f"{settings.BASE_URL}/api/payments/success/",
                    cancel_url=f"{settings.BASE_URL}/api/payments/cancel/",
                    metadata={"payment_id": str(payment.id)}
                )
                
                payment.provider_reference = session.id
                payment.save()
                
                return {
                    "success": True,
                    "checkout_url": session.url,
                    "session_id": session.id,
                    "payment_id": str(payment.id)
                }
                
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _initiate_flutterwave_payment(self, payment):
        """Initiate Flutterwave payment"""
        payload = {
            "tx_ref": str(payment.id),
            "amount": payment.amount,
            "currency": payment.currency,
            "redirect_url": f"{settings.BASE_URL}/api/payments/verify/",
            "customer": {
                "email": payment.tenant.email if hasattr(payment, 'tenant') else payment.student.email,
                "name": payment.tenant.name if hasattr(payment, 'tenant') else payment.student.get_full_name(),
            },
            "meta": {
                "payment_id": str(payment.id),
                "payment_type": "subscription" if hasattr(payment, 'subscription_plan') else "student",
            }
        }
        
        response = requests.post(
            f"{self.base_url}/payments",
            headers=self._get_headers(),
            json=payload
        )
        
        if response.status_code == 200:
            data = response.json()
            payment.provider_reference = data["data"]["tx_ref"]
            payment.save()
            return {
                "success": True,
                "payment_url": data["data"]["link"],
                "reference": data["data"]["tx_ref"],
                "payment_id": str(payment.id)
            }
        
        return {"success": False, "error": "Failed to initialize payment"}
    
    def verify_payment(self, reference):
        """Verify payment status"""
        if self.provider_name == "paystack":
            return self._verify_paystack_payment(reference)
        elif self.provider_name == "stripe":
            return self._verify_stripe_payment(reference)
        elif self.provider_name == "flutterwave":
            return self._verify_flutterwave_payment(reference)
    
    def _verify_paystack_payment(self, reference):
        """Verify Paystack payment"""
        response = requests.get(
            f"{self.base_url}/transaction/verify/{reference}",
            headers=self._get_headers()
        )
        
        if response.status_code == 200:
            data = response.json()
            if data["data"]["status"] == "success":
                return self._process_successful_payment(reference, data["data"])
        
        return {"success": False, "error": "Payment verification failed"}
    
    def _verify_stripe_payment(self, session_id):
        """Verify Stripe payment"""
        try:
            session = stripe.checkout.Session.retrieve(session_id)
            if session.payment_status == "paid":
                return self._process_successful_payment(session_id, session)
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _verify_flutterwave_payment(self, reference):
        """Verify Flutterwave payment"""
        response = requests.get(
            f"{self.base_url}/transactions/{reference}/verify",
            headers=self._get_headers()
        )
        
        if response.status_code == 200:
            data = response.json()
            if data["data"]["status"] == "successful":
                return self._process_successful_payment(reference, data["data"])
        
        return {"success": False, "error": "Payment verification failed"}
    
    def _process_successful_payment(self, reference, payment_data):
        """Process successful payment"""
        try:
            # Find the payment record
            if hasattr(payment_data, 'metadata'):
                payment_id = payment_data.metadata.get('payment_id')
            else:
                payment_id = payment_data.get('metadata', {}).get('payment_id')
            
            if not payment_id:
                return {"success": False, "error": "Payment ID not found"}
            
            # Update payment status
            payment = None
            try:
                payment = TenantSubscriptionPayment.objects.get(id=payment_id)
            except TenantSubscriptionPayment.DoesNotExist:
                try:
                    payment = StudentPayment.objects.get(id=payment_id)
                except StudentPayment.DoesNotExist:
                    return {"success": False, "error": "Payment record not found"}
            
            payment.status = "completed"
            payment.provider_payment_id = reference
            payment.paid_at = timezone.now()
            payment.save()
            
            # Process based on payment type
            if isinstance(payment, TenantSubscriptionPayment):
                return self._process_subscription_payment(payment)
            else:
                return self._process_student_payment(payment)
                
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _process_subscription_payment(self, payment):
        """Process subscription payment"""
        # Create or update tenant subscription
        subscription, created = TenantSubscription.objects.get_or_create(
            tenant=payment.tenant,
            defaults={
                'plan': payment.subscription_plan,
                'billing_cycle': payment.billing_cycle,
                'status': 'active',
                'start_date': payment.billing_start_date,
                'end_date': payment.billing_end_date,
                'amount_paid': payment.amount,
                'currency': payment.currency,
            }
        )
        
        if not created:
            subscription.plan = payment.subscription_plan
            subscription.billing_cycle = payment.billing_cycle
            subscription.status = 'active'
            subscription.end_date = payment.billing_end_date
            subscription.amount_paid = payment.amount
            subscription.save()
        
        # Update tenant status
        payment.tenant.status = 'active'
        payment.tenant.save()
        
        return {"success": True, "subscription_updated": True}
    
    def _process_student_payment(self, payment):
        """Process student payment"""
        # Here you can add logic for student payment processing
        # For example, updating student records, sending notifications, etc.
        return {"success": True, "student_payment_processed": True}
    
    def _calculate_end_date(self, billing_cycle):
        """Calculate end date based on billing cycle"""
        now = timezone.now()
        if billing_cycle == "monthly":
            return now + timedelta(days=30)
        elif billing_cycle == "termly":
            return now + timedelta(days=90)  # 3 months
        elif billing_cycle == "session":
            return now + timedelta(days=365)  # 1 year
        return now + timedelta(days=30)
    
    def _get_stripe_price_id(self, plan, billing_cycle):
        """Get Stripe price ID for plan and billing cycle"""
        # This would need to be configured in Stripe dashboard
        # For now, return a placeholder
        return f"price_{plan.plan_type}_{billing_cycle}"
    
    def handle_webhook(self, payload, signature):
        """Handle webhook from payment provider"""
        webhook = PaymentWebhook.objects.create(
            payment_provider=self.provider,
            event_type="payment_webhook",
            event_data=payload
        )
        
        try:
            if self.provider_name == "paystack":
                return self._handle_paystack_webhook(payload, signature, webhook)
            elif self.provider_name == "stripe":
                return self._handle_stripe_webhook(payload, signature, webhook)
            elif self.provider_name == "flutterwave":
                return self._handle_flutterwave_webhook(payload, signature, webhook)
        except Exception as e:
            webhook.status = "failed"
            webhook.error_message = str(e)
            webhook.save()
            return {"success": False, "error": str(e)}
    
    def _handle_paystack_webhook(self, payload, signature, webhook):
        """Handle Paystack webhook"""
        # Verify webhook signature
        if not self._verify_paystack_signature(payload, signature):
            webhook.status = "failed"
            webhook.error_message = "Invalid signature"
            webhook.save()
            return {"success": False, "error": "Invalid signature"}
        
        event = payload.get("event")
        if event == "charge.success":
            reference = payload["data"]["reference"]
            return self.verify_payment(reference)
        
        webhook.status = "processed"
        webhook.processed_at = timezone.now()
        webhook.save()
        return {"success": True}
    
    def _handle_stripe_webhook(self, payload, signature, webhook):
        """Handle Stripe webhook"""
        try:
            event = stripe.Webhook.construct_event(
                payload, signature, self.provider.webhook_secret
            )
            
            if event["type"] == "checkout.session.completed":
                session = event["data"]["object"]
                return self.verify_payment(session["id"])
            
            webhook.status = "processed"
            webhook.processed_at = timezone.now()
            webhook.save()
            return {"success": True}
            
        except Exception as e:
            webhook.status = "failed"
            webhook.error_message = str(e)
            webhook.save()
            return {"success": False, "error": str(e)}
    
    def _handle_flutterwave_webhook(self, payload, signature, webhook):
        """Handle Flutterwave webhook"""
        # Verify webhook signature
        if not self._verify_flutterwave_signature(payload, signature):
            webhook.status = "failed"
            webhook.error_message = "Invalid signature"
            webhook.save()
            return {"success": False, "error": "Invalid signature"}
        
        event = payload.get("event")
        if event == "charge.completed":
            reference = payload["data"]["tx_ref"]
            return self.verify_payment(reference)
        
        webhook.status = "processed"
        webhook.processed_at = timezone.now()
        webhook.save()
        return {"success": True}
    
    def _verify_paystack_signature(self, payload, signature):
        """Verify Paystack webhook signature"""
        # Implementation depends on Paystack's signature verification method
        return True  # Placeholder
    
    def _verify_flutterwave_signature(self, payload, signature):
        """Verify Flutterwave webhook signature"""
        # Implementation depends on Flutterwave's signature verification method
        return True  # Placeholder 