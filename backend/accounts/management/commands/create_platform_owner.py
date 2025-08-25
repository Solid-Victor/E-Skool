# accounts/management/commands/create_platform_owner.py
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.core.validators import validate_email
from django.core.exceptions import ValidationError

User = get_user_model()


class Command(BaseCommand):
    help = 'Create the initial platform owner user'

    def add_arguments(self, parser):
        parser.add_argument(
            '--email',
            type=str,
            required=True,
            help='Email address for the platform owner'
        )
        parser.add_argument(
            '--username',
            type=str,
            required=True,
            help='Username for the platform owner'
        )
        parser.add_argument(
            '--first-name',
            type=str,
            required=True,
            help='First name for the platform owner'
        )
        parser.add_argument(
            '--last-name',
            type=str,
            required=True,
            help='Last name for the platform owner'
        )
        parser.add_argument(
            '--password',
            type=str,
            required=True,
            help='Password for the platform owner'
        )

    def handle(self, *args, **options):
        email = options['email']
        username = options['username']
        first_name = options['first_name']
        last_name = options['last_name']
        password = options['password']

        # Validate email
        try:
            validate_email(email)
        except ValidationError:
            self.stdout.write(
                self.style.ERROR(f'Invalid email address: {email}')
            )
            return

        # Check if user already exists
        if User.objects.filter(email=email).exists():
            self.stdout.write(
                self.style.WARNING(f'User with email {email} already exists')
            )
            return

        if User.objects.filter(username=username).exists():
            self.stdout.write(
                self.style.WARNING(f'User with username {username} already exists')
            )
            return

        # Check if platform owner already exists
        if User.objects.filter(role="platform_owner").exists():
            self.stdout.write(
                self.style.WARNING('Platform owner already exists')
            )
            return

        try:
            # Create platform owner
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name,
                role="platform_owner",
                is_active=True,
                is_staff=True,
                is_superuser=True,
            )

            self.stdout.write(
                self.style.SUCCESS(
                    f'Successfully created platform owner: {user.get_full_name()} ({user.email})'
                )
            )
            self.stdout.write(
                self.style.SUCCESS(
                    'You can now log in to the platform dashboard using these credentials.'
                )
            )

        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'Error creating platform owner: {str(e)}')
            ) 