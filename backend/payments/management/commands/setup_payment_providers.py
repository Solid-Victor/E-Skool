from django.core.management.base import BaseCommand
from payments.models import PaymentProvider


class Command(BaseCommand):
    help = 'Set up default payment providers'

    def handle(self, *args, **options):
        providers_data = [
            {
                'name': 'paystack',
                'is_active': True,
                'test_mode': True,
                'public_key': 'pk_test_...',  # Replace with actual test key
                'secret_key': 'sk_test_...',  # Replace with actual test key
                'webhook_secret': 'whsec_...',  # Replace with actual webhook secret
            },
            {
                'name': 'stripe',
                'is_active': True,
                'test_mode': True,
                'public_key': 'pk_test_...',  # Replace with actual test key
                'secret_key': 'sk_test_...',  # Replace with actual test key
                'webhook_secret': 'whsec_...',  # Replace with actual webhook secret
            },
            {
                'name': 'flutterwave',
                'is_active': True,
                'test_mode': True,
                'public_key': 'FLWPUBK_TEST_...',  # Replace with actual test key
                'secret_key': 'FLWSECK_TEST_...',  # Replace with actual test key
                'webhook_secret': '...',  # Replace with actual webhook secret
            },
        ]

        created_count = 0
        updated_count = 0

        for provider_data in providers_data:
            provider, created = PaymentProvider.objects.update_or_create(
                name=provider_data['name'],
                defaults=provider_data
            )
            
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created provider: {provider.name}')
                )
            else:
                updated_count += 1
                self.stdout.write(
                    self.style.WARNING(f'Updated provider: {provider.name}')
                )

        self.stdout.write(
            self.style.SUCCESS(
                f'Successfully set up payment providers. '
                f'Created: {created_count}, Updated: {updated_count}'
            )
        ) 