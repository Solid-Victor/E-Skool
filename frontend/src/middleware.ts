import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Route configuration
const PUBLIC_ROUTES = [
  '/',
  '/login',
  '/create-school',
  '/about',
  '/contact',
  '/pricing',
  '/features',
  '/benefits',
];

const ADMIN_ROUTES = [
  '/admin',
  '/admin/dashboard',
  '/admin/settings',
  '/admin/users',
];

const PLATFORM_ROUTES = [
  '/dashboard',
  '/analytics',
  '/tenants',
  '/reports',
  '/activity',
  '/revenue',
  '/settings',
  '/payments',
];

const TENANT_ROUTES = [
  '/students',
  '/teachers',
  '/classes',
  '/settings',
];

// Helper function to check if the path starts with any of the provided routes
const pathStartsWith = (path: string, routes: string[]): boolean => {
  return routes.some(route => path.startsWith(route));
};

// Helper to get tenant from subdomain
const getTenantFromHost = (host: string): string | null => {
  const parts = host.split('.');
  if (parts.length > 2) {
    return parts[0];
  }
  return null;
};

export async function middleware(request: NextRequest) {
  const { pathname, search, origin, href } = request.nextUrl;
  const host = request.headers.get('host') || '';

  // Debug logging
  console.log('Middleware - Pathname:', pathname);
  console.log('Middleware - Host:', host);

  // Get tenant from subdomain
  const tenant = getTenantFromHost(host);
  
  // Get tokens from cookies and localStorage (for platform auth)
  const accessToken = request.cookies.get('accessToken')?.value;
  const refreshToken = request.cookies.get('refreshToken')?.value;
  
  // For platform routes, check localStorage tokens (we'll need to handle this differently)
  // Since middleware can't access localStorage directly, we'll rely on the client-side auth check

  // Check if it's an API route
  if (pathname.startsWith('/api')) {
    console.log('Middleware - API route detected');
    // Allow public API routes
    if (pathname.startsWith('/api/public')) {
      return NextResponse.next();
    }

    // For protected API routes, ensure token is present
    if (!accessToken) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Add tenant header for tenant-specific API routes
    if (tenant) {
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-tenant-id', tenant);
      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }

    return NextResponse.next();
  }

  // Handle public routes
  if (PUBLIC_ROUTES.includes(pathname) || pathname.startsWith('/_next')) {
    console.log('Middleware - Public route detected');
    // Redirect authenticated users away from login/register pages
          if (accessToken && (pathname === '/login' || pathname === '/create-school')) {
        const destination = tenant 
          ? `https://${tenant}.${host}/school-dashboard`
          : '/admin/dashboard';
        return NextResponse.redirect(new URL(destination, origin));
      }
    return NextResponse.next();
  }

  // Handle platform routes (no subdomain required)
  if (pathStartsWith(pathname, PLATFORM_ROUTES)) {
    console.log('Middleware - Platform route detected, allowing access');
    // For platform routes, we'll let the client-side auth handle it
    // since we can't access localStorage in middleware
    return NextResponse.next();
  }

  // Handle admin routes
  if (pathStartsWith(pathname, ADMIN_ROUTES)) {
    console.log('Middleware - Admin route detected');
    if (!accessToken) {
      const searchParams = new URLSearchParams({
        redirect: pathname + search,
      });
      return NextResponse.redirect(new URL('/login?' + searchParams.toString(), origin));
    }
    return NextResponse.next();
  }

  // Handle tenant routes
  if (pathStartsWith(pathname, TENANT_ROUTES)) {
    console.log('Middleware - Tenant route detected');
    // Ensure we have a tenant
    if (!tenant) {
      return NextResponse.redirect(new URL('/', origin));
    }

    // Check authentication
    if (!accessToken) {
      const searchParams = new URLSearchParams({
        redirect: pathname + search,
        tenant: tenant,
      });
      return NextResponse.redirect(new URL('/login?' + searchParams.toString(), origin));
    }

    // Verify tenant access (you might want to add more validation here)
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/tenants/validate/`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'x-tenant-id': tenant,
        },
      });

      if (!response.ok) {
        // Clear invalid tokens
        const response = NextResponse.redirect(new URL('/login', origin));
        response.cookies.delete('accessToken');
        response.cookies.delete('refreshToken');
        return response;
      }
    } catch (error) {
      console.error('Tenant validation error:', error);
      return NextResponse.redirect(new URL('/error', origin));
    }
  }

  console.log('Middleware - Default route, allowing access');
  // Default: allow request
  return NextResponse.next();
}

// Configure middleware matching
export const config = {
  matcher: [
    // Match all routes except static files and api routes
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
