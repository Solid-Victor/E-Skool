from django.core.management.base import BaseCommand
from tenants.models import Tenant
from accounts.models import CustomUser


class Command(BaseCommand):
    help = 'List all tenants and their associated users'

    def handle(self, *args, **options):
        tenants = Tenant.objects.all()
        
        self.stdout.write(self.style.SUCCESS('=== REGISTERED TENANTS ==='))
        for tenant in tenants:
            self.stdout.write(f'\nTenant: {tenant.name}')
            self.stdout.write(f'Subdomain: {tenant.subdomain}')
            self.stdout.write(f'Email: {tenant.email}')
            self.stdout.write(f'Status: {tenant.status}')
            
            # Get users associated with this tenant
            users = CustomUser.objects.filter(tenant=tenant)
            if users.exists():
                self.stdout.write('Users:')
                for user in users:
                    self.stdout.write(f'  - Username: {user.username}')
                    self.stdout.write(f'    Email: {user.email}')
                    self.stdout.write(f'    Role: {user.role}')
                    self.stdout.write(f'    Is Active: {user.is_active}')
                    self.stdout.write(f'    Password: {user.password[:50]}...' if user.password else '    Password: Not set')
            else:
                self.stdout.write('  No users associated with this tenant')
            
            self.stdout.write('-' * 50)
        
        # Also show all users with tenant field
        self.stdout.write(self.style.SUCCESS('\n=== ALL USERS WITH TENANT FIELD ==='))
        users_with_tenant = CustomUser.objects.filter(tenant__isnull=False)
        for user in users_with_tenant:
            self.stdout.write(f'Username: {user.username}, Email: {user.email}, Role: {user.role}, Tenant: {user.tenant.name if user.tenant else "None"}') 