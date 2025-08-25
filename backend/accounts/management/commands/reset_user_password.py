from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction

User = get_user_model()

class Command(BaseCommand):
    help = 'Reset password for a user by email'

    def add_arguments(self, parser):
        parser.add_argument('email', type=str, help='Email of the user')
        parser.add_argument('new_password', type=str, help='New password for the user')

    def handle(self, *args, **options):
        email = options['email']
        new_password = options['new_password']

        try:
            with transaction.atomic():
                user = User.objects.get(email=email)
                user.set_password(new_password)
                user.save()
                
                self.stdout.write(
                    self.style.SUCCESS(
                        f'Successfully reset password for user: {user.email}'
                    )
                )
                self.stdout.write(
                    f'New password: {new_password}'
                )
                
        except User.DoesNotExist:
            self.stdout.write(
                self.style.ERROR(f'User with email {email} does not exist')
            )
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'Error resetting password: {str(e)}')
            ) 