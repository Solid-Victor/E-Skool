from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction

User = get_user_model()

class Command(BaseCommand):
    help = 'Create a new user with specified details'

    def add_arguments(self, parser):
        parser.add_argument('--email', type=str, required=True, help='Email of the user')
        parser.add_argument('--username', type=str, required=True, help='Username for the user')
        parser.add_argument('--first-name', type=str, required=True, help='First name of the user')
        parser.add_argument('--last-name', type=str, required=True, help='Last name of the user')
        parser.add_argument('--password', type=str, required=True, help='Password for the user')
        parser.add_argument('--role', type=str, default='platform_owner', choices=['platform_owner', 'platform_admin', 'tenant_admin', 'tenant_user'], help='Role of the user')

    def handle(self, *args, **options):
        email = options['email']
        username = options['username']
        first_name = options['first_name']
        last_name = options['last_name']
        password = options['password']
        role = options['role']

        try:
            with transaction.atomic():
                # Check if user already exists
                if User.objects.filter(email=email).exists():
                    self.stdout.write(
                        self.style.WARNING(f'User with email {email} already exists')
                    )
                    return

                # Create new user
                user = User.objects.create_user(
                    username=username,
                    email=email,
                    first_name=first_name,
                    last_name=last_name,
                    password=password,
                    role=role,
                    is_active=True,
                    is_staff=True,
                    is_superuser=(role == 'platform_owner')
                )
                
                self.stdout.write(
                    self.style.SUCCESS(
                        f'Successfully created user: {user.email}'
                    )
                )
                self.stdout.write(f'Username: {username}')
                self.stdout.write(f'Password: {password}')
                self.stdout.write(f'Role: {role}')
                
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'Error creating user: {str(e)}')
            ) 