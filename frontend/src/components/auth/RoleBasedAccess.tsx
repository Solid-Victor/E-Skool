/**
 * Role-based access control component
 * This component conditionally renders its children based on user permissions
 */
import { ReactNode } from 'react';
import { useRolePermissions } from '@/hooks/useRolePermissions';
import { Permission } from '@/lib/role-permissions';

interface RoleBasedAccessProps {
  children: ReactNode;
  requiredPermission?: Permission;
  requireAdmin?: boolean;
  fallback?: ReactNode;
}

/**
 * Component that conditionally renders content based on user permissions
 * 
 * @param children - Content to render if user has permission
 * @param requiredPermission - Permission required to view the content
 * @param requireAdmin - Whether admin role is required
 * @param fallback - Content to render if user doesn't have permission
 */
export function RoleBasedAccess({
  children,
  requiredPermission,
  requireAdmin = false,
  fallback = null,
}: RoleBasedAccessProps) {
  const { checkPermission, isAdmin, loading } = useRolePermissions();
  
  // While loading, don't render anything
  if (loading) return null;
  
  // Check if user meets the permission requirements
  const hasRequiredPermission = requiredPermission ? checkPermission(requiredPermission) : true;
  const meetsAdminRequirement = requireAdmin ? isAdmin : true;
  
  // Render children only if all requirements are met
  if (hasRequiredPermission && meetsAdminRequirement) {
    return <>{children}</>;
  }
  
  // Otherwise render the fallback content
  return <>{fallback}</>;
}