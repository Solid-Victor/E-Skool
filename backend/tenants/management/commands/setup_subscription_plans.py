from django.core.management.base import BaseCommand
from tenants.models import SubscriptionPlan


class Command(BaseCommand):
    help = 'Set up default subscription plans'

    def handle(self, *args, **options):
        plans_data = [
            {
                'name': 'Basic Plan',
                'plan_type': 'basic',
                'price_monthly': 50000.00,  # ₦50,000
                'price_termly': 135000.00,   # ₦135,000 (3 months)
                'price_session': 450000.00,  # ₦450,000 (1 year)
                'student_limit': 200,
                'description': 'Perfect for small schools getting started with digital management',
                'features_list': [
                    'Student Management',
                    'Basic Attendance Tracking',
                    'Simple Grade Book',
                    'Parent Communication',
                    'Basic Reporting',
                    'Email Support',
                    'Mobile App Access',
                    'Basic Analytics'
                ],
                'talent_pool_access': False,
                'advanced_analytics': False,
                'api_access': False,
                'priority_support': False,
                'custom_branding': False,
                'white_label': False,
                'dedicated_support': False,
                'sla_guarantee': False,
            },
            {
                'name': 'Pro Plan',
                'plan_type': 'pro',
                'price_monthly': 100000.00,  # ₦100,000
                'price_termly': 270000.00,   # ₦270,000 (3 months)
                'price_session': 900000.00,  # ₦900,000 (1 year)
                'student_limit': 500,
                'description': 'Ideal for growing schools with advanced needs',
                'features_list': [
                    'Everything in Basic',
                    'Advanced Attendance System',
                    'Complete Grade Management',
                    'Parent & Student Portal',
                    'Comprehensive Reporting',
                    'Priority Email Support',
                    'Staff Training',
                    'Custom Branding',
                    'API Access',
                    'Advanced Analytics',
                    'Talent Pool Access',
                    'Multi-campus Support'
                ],
                'talent_pool_access': True,
                'advanced_analytics': True,
                'api_access': True,
                'priority_support': True,
                'custom_branding': True,
                'white_label': False,
                'dedicated_support': False,
                'sla_guarantee': False,
            },
            {
                'name': 'Custom Plan',
                'plan_type': 'custom',
                'price_monthly': 200000.00,  # ₦200,000
                'price_termly': 540000.00,   # ₦540,000 (3 months)
                'price_session': 1800000.00, # ₦1,800,000 (1 year)
                'student_limit': 1000,
                'description': 'For schools with specific requirements and custom features',
                'features_list': [
                    'Everything in Pro',
                    'Custom Features Development',
                    'White-label Solution',
                    'Advanced Analytics',
                    'Dedicated Support',
                    '24/7 Phone Support',
                    'On-site Training',
                    'Custom Integrations',
                    'SLA Guarantee',
                    'Unlimited API Calls',
                    'Custom Workflows',
                    'Advanced Security Features'
                ],
                'talent_pool_access': True,
                'advanced_analytics': True,
                'api_access': True,
                'priority_support': True,
                'custom_branding': True,
                'white_label': True,
                'dedicated_support': True,
                'sla_guarantee': True,
            },
            {
                'name': 'Enterprise Plan',
                'plan_type': 'enterprise',
                'price_monthly': 500000.00,  # ₦500,000
                'price_termly': 1350000.00,  # ₦1,350,000 (3 months)
                'price_session': 4500000.00, # ₦4,500,000 (1 year)
                'student_limit': 5000,
                'description': 'For large institutions with enterprise-level requirements',
                'features_list': [
                    'Everything in Custom',
                    'Unlimited Students',
                    'Enterprise-grade Security',
                    'Custom Development',
                    'White-label Solution',
                    'Advanced Analytics',
                    'Dedicated Support Team',
                    '24/7 Phone Support',
                    'On-site Training',
                    'Custom Integrations',
                    'SLA Guarantee',
                    'Unlimited API Calls',
                    'Custom Workflows',
                    'Advanced Security Features',
                    'Multi-tenant Architecture',
                    'Custom Reporting',
                    'Advanced Compliance'
                ],
                'talent_pool_access': True,
                'advanced_analytics': True,
                'api_access': True,
                'priority_support': True,
                'custom_branding': True,
                'white_label': True,
                'dedicated_support': True,
                'sla_guarantee': True,
            },
        ]

        created_count = 0
        updated_count = 0

        for plan_data in plans_data:
            plan, created = SubscriptionPlan.objects.update_or_create(
                plan_type=plan_data['plan_type'],
                defaults=plan_data
            )
            
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created plan: {plan.name}')
                )
            else:
                updated_count += 1
                self.stdout.write(
                    self.style.WARNING(f'Updated plan: {plan.name}')
                )

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully set up subscription plans. '
                f'Created: {created_count}, Updated: {updated_count}'
            )
        ) 