'use client';
import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { usePlatformAuth } from '@/hooks/authentication/usePlatformAuth';

interface PlatformProtectedRouteProps {
  children: ReactNode;
  requiredRole?: 'platform_owner' | 'platform_admin';
}

export default function PlatformProtectedRoute({ 
  children, 
  requiredRole 
}: PlatformProtectedRouteProps) {
  const { user, isAuthenticated, isLoading } = usePlatformAuth();
  const router = useRouter();

  // Debug logging
  console.log('PlatformProtectedRoute - State:', {
    isAuthenticated,
    isLoading,
    user: user ? { id: user.id, username: user.username, role: user.role } : null,
    requiredRole
  });

  useEffect(() => {
    console.log('PlatformProtectedRoute - useEffect triggered:', {
      isLoading,
      isAuthenticated
    });
    
    if (!isLoading && !isAuthenticated) {
      console.log('PlatformProtectedRoute - Redirecting to /platform (not authenticated)');
      router.push('/platform');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    if (!isLoading && isAuthenticated && requiredRole && user) {
      if (requiredRole === 'platform_owner' && user.role !== 'platform_owner') {
        console.log('PlatformProtectedRoute - Redirecting to /platform/dashboard (insufficient role)');
        router.push('/platform/dashboard');
      }
    }
  }, [isAuthenticated, isLoading, user, requiredRole, router]);

  if (isLoading) {
    console.log('PlatformProtectedRoute - Showing loading state');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading platform dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('PlatformProtectedRoute - Not authenticated, returning null');
    return null; // Will redirect to login
  }

  if (requiredRole && user && user.role !== requiredRole) {
    console.log('PlatformProtectedRoute - Insufficient role, showing access denied');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-16 w-16 bg-red-600 rounded-full flex items-center justify-center">
            <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="mt-6 text-2xl font-bold text-gray-900">Access Denied</h2>
          <p className="mt-2 text-gray-600">
            You don't have permission to access this page.
          </p>
        </div>
      </div>
    );
  }

  console.log('PlatformProtectedRoute - Rendering children');
  return <>{children}</>;
} 