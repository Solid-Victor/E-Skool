import { ReactNode, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { RootState } from '@/redux/store';
import LoadingSpinner from '@/components/common/LoadingSpinner';

// Public routes that don't require authentication
const PUBLIC_ROUTES = [
  '/',                    // Landing page
  '/admin/login',         // Admin login
  '/school/register',     // School registration
  '/about',              // About page
  '/contact',            // Contact page
];

interface ProtectedRouteProps {
  children: ReactNode;
  isPublic?: boolean;    // Flag for public routes
  requireAdmin?: boolean;
  redirectTo?: string;
}

const ProtectedRoute = ({
  children,
  isPublic = false,
  requireAdmin = false,
  redirectTo = '/admin/login',
}: ProtectedRouteProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const { isAdminAuthenticated, adminUser, adminTokens } = useSelector(
    (state: RootState) => state.adminAuth
  );

  // Helper function to check if the user is authenticated
  const checkAuthentication = () => {
    return isAdminAuthenticated && adminTokens && 
           adminTokens.access && adminTokens.refresh &&
           adminTokens.tokenType === 'Bearer' &&
           adminUser?.id;
  };

  useEffect(() => {
    const validateRoute = async () => {
      try {
        const currentPath = router.pathname;
        const isAuthenticated = checkAuthentication();

        // Skip validation for initial page load "/"
        if (currentPath === '/' && router.pathname === router.asPath) {
          setIsLoading(false);
          return;
        }

        // Handle public routes
        if (isPublic || PUBLIC_ROUTES.includes(currentPath)) {
          // Redirect authenticated users away from login/register
          if (isAuthenticated && ['/admin/login', '/school/register'].includes(currentPath)) {
            await router.replace('/admin/dashboard');
          }
          setIsLoading(false);
          return;
        }

        // Handle protected routes
        if (!isAuthenticated) {
          // Store the intended destination
          const returnUrl = encodeURIComponent(router.asPath);
          localStorage.setItem('returnUrl', router.asPath);
          await router.replace(`${redirectTo}?redirect=${returnUrl}`);
          return;
        }

        // Check admin requirement
        if (requireAdmin && (!adminUser || adminUser.role !== 'admin')) {
          await router.replace('/403');
          return;
        }

        // Check token expiration
        if (adminTokens) {
          const tokenExpiryTime = Date.now() + (adminTokens.expiresIn * 1000);
          if (Date.now() >= tokenExpiryTime) {
            await router.replace(`${redirectTo}?reason=session_expired`);
            return;
          }
        }

        setIsLoading(false);
      } catch (error) {
        console.error('Route validation error:', error);
        setIsLoading(false);
      }
    };

    validateRoute();
  }, [
    isAdminAuthenticated,
    adminUser,
    adminTokens,
    isPublic,
    requireAdmin,
    redirectTo,
    router,
  ]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // If public route or properly authenticated, render children
  if (isPublic || checkAuthentication()) {
    return <>{children}</>;
  }

  // This will briefly show before redirect happens
  return null;
};

export default ProtectedRoute;
