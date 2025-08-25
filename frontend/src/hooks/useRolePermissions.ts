/**
 * Custom hook for handling role-based permissions
 */
import { useState, useEffect } from 'react';
import { Permission, hasPermission, isAdminRole } from '@/lib/role-permissions';

interface UseRolePermissionsReturn {
  role: string | null;
  loading: boolean;
  checkPermission: (permission: Permission) => boolean;
  isAdmin: boolean;
}

export function useRolePermissions(): UseRolePermissionsReturn {
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  
  useEffect(() => {
    // Get user data from localStorage
    const getUserData = () => {
      try {
        const userDataString = localStorage.getItem('userData');
        if (userDataString) {
          const userData = JSON.parse(userDataString);
          setRole(userData.role || null);
        } else {
          setRole(null);
        }
      } catch (error) {
        console.error('Error retrieving user role:', error);
        setRole(null);
      } finally {
        setLoading(false);
      }
    };
    
    getUserData();
    
    // Listen for storage events (in case user data changes in another tab)
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'userData') {
        getUserData();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);
  
  // Function to check if the user has a specific permission
  const checkPermission = (permission: Permission): boolean => {
    if (!role) return false;
    return hasPermission(role, permission);
  };
  
  // Function to check if the user has an admin role
  const isAdmin = role ? isAdminRole(role) : false;
  
  return {
    role,
    loading,
    checkPermission,
    isAdmin,
  };
}