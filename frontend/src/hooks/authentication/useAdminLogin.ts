
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import {
  setLoginStatus,
  setLoginError,
  setAdminLoginSuccess,
  resetLoginState,
  startAdminLogout,
  setLogoutStatus,
  setSessionValidationStatus,
  setSessionValidationError,
  setSessionExpired,
  setSessionValid
} from '@/redux/slices/admin-auth';
import { config } from '@/config';
import { AdminUser, AdminTenant, AdminTokens, AdminSession } from '@/types/admin';

interface ValidateAdminResponse {
  isValid: boolean;
}

interface CheckAdminPrivilegesResponse {
  isAdmin: boolean;
}

export interface AdminLoginSuccessPayload {
  user: AdminUser;
  tokens: AdminTokens;
  session: AdminSession;
  tenant?: AdminTenant;
  privileges?: string[];
}

export interface AdminLoginForm {
  email: string;
  password: string;
  subdomain?: string;
}

export interface AdminLoginResponse {
  user: AdminUser;
  tokens: AdminTokens;
  session: AdminSession;
  tenant?: AdminTenant;
  privileges?: string[];
  detail?: string;
}

export const useAdminLogin = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loginError, setLocalLoginError] = useState<string | null>(null);
  const [isValidatingCredentials, setIsValidatingCredentials] = useState<boolean>(false);

  // Validate admin credentials
  const validateAdminCredentials = async (email: string, password: string): Promise<boolean> => {
    if (!email || !password) {
      return false;
    }

    setIsValidatingCredentials(true);
    try {
      // We'll just do basic validation here instead of making an API call
      // This avoids making duplicate API calls to the same endpoint
      const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const isPasswordValid = password.length >= 8;
      
      return isEmailValid && isPasswordValid;
    } catch (error) {
      console.error('Error validating admin credentials:', error);
      return false;
    } finally {
      setIsValidatingCredentials(false);
    }
  };

  // Check if user has admin privileges
  const checkAdminPrivileges = async (userId: string, tenantId: string | undefined): Promise<boolean> => {
    if (!userId || !tenantId) return false;
    try {
      const response = await fetch(`${config.api.baseUrl}/api/accounts/check-admin-privileges/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ user_id: userId, tenant_id: tenantId }),
      });

      if (response.ok) {
        const data: CheckAdminPrivilegesResponse = await response.json();
        return data.isAdmin;
      }
      return false;
    } catch (error) {
      console.error('Error checking admin privileges:', error);
      return false;
    }
  };

  const handleAdminLogin = async (formData: AdminLoginForm): Promise<AdminLoginResponse> => {
    try {
      setIsLoading(true);
      setLocalLoginError(null);
      dispatch(setLoginStatus('pending'));
      dispatch(setLoginError(null));

      // First, validate the credentials client-side
      const areCredentialsValid = await validateAdminCredentials(formData.email, formData.password);
      if (!areCredentialsValid) {
        const error = 'Invalid admin credentials. Please check your email and password.';
        setLocalLoginError(error);
        throw new Error(error);
      }

      // Prepare the login payload
      const loginPayload = {
        email: formData.email,
        password: formData.password
      };
      
      if (formData.subdomain) {
        (loginPayload as { email: string; password: string; subdomain?: string }).subdomain = formData.subdomain;
      }

      const response = await fetch(`${config.api.baseUrl}/api/accounts/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(loginPayload),
        credentials: 'include',
      });

      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch (e) {
          const errorMessage = `Login failed with status: ${response.status}`;
          setLocalLoginError(errorMessage);
          throw new Error(errorMessage);
        }
        
        let errorMessage: string = 'Admin login failed';

        if (errorData.error) {
          errorMessage = errorData.error;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData.non_field_errors && Array.isArray(errorData.non_field_errors)) {
          errorMessage = errorData.non_field_errors[0];
        }

        if (errorMessage.includes('Invalid credentials')) {
          errorMessage = 'Invalid admin credentials. Please check your email and password.';
        } else if (errorMessage.includes('not authorized')) {
          errorMessage = 'You are not authorized to access this admin panel.';
        } else if (errorMessage.includes('account disabled')) {
          errorMessage = 'Your admin account has been disabled. Please contact support.';
        } else if (errorMessage.includes('Please access via your school subdomain')) {
          errorMessage = 'Please use your school-specific login URL to access your account.';
        }

        console.error('Login error response:', errorData);
        setLocalLoginError(errorMessage);
        throw new Error(errorMessage);
      }

      const responseData = await response.json();
      
      const data: AdminLoginResponse = {
        user: {
          id: responseData.user.id,
          email: responseData.user.email,
          firstName: responseData.user.first_name,
          lastName: responseData.user.last_name,
          phone: responseData.user.phone,
          role: responseData.user.role,
          permissions: responseData.user.privileges || [],
          isActive: responseData.user.is_verified,
          lastLogin: new Date().toISOString(),
          createdAt: responseData.user.created_at,
          updatedAt: responseData.user.updated_at || new Date().toISOString()
        },
        tokens: {
          access: responseData.tokens.access,
          refresh: responseData.tokens.refresh,
          expiresIn: responseData.tokens.expiresIn || 3600,
          tokenType: 'Bearer'
        },
        session: responseData.session || {
          sessionId: crypto.randomUUID(),
          loginTime: new Date().toISOString(),
          lastActivity: new Date().toISOString(),
          sessionType: 'admin',
          expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
          userAgent: navigator.userAgent
        },
        tenant: responseData.user.tenant ? {
          id: responseData.user.tenant,
          name: responseData.user.tenant_name || '',
          subdomain: responseData.user.subdomain || '',
          email: responseData.user.email,
          phone: responseData.user.phone,
          address: responseData.user.address,
          schoolType: responseData.user.school_type,
          studentCapacity: responseData.user.student_capacity,
          establishedYear: responseData.user.established_year,
          status: responseData.user.status || 'active',
          createdAt: responseData.user.created_at,
          updatedAt: responseData.user.updated_at || new Date().toISOString()
        } : undefined,
        privileges: responseData.user.privileges || []
      };

      // Store admin tokens and data in localStorage
      localStorage.setItem('adminAccessToken', responseData.tokens.access);
      localStorage.setItem('adminRefreshToken', responseData.tokens.refresh);
      localStorage.setItem('adminUserData', JSON.stringify(data.user));
      
      if (data.tenant) {
        localStorage.setItem('adminTenantData', JSON.stringify(data.tenant));
        localStorage.setItem('currentTenantId', data.tenant.id);
      }

      // Store admin session info
      localStorage.setItem('adminSession', JSON.stringify(data.session));

      // Update Redux state with complete login data
      dispatch(setAdminLoginSuccess({
        user: data.user,
        tokens: data.tokens,
        session: data.session,
        tenant: data.tenant,
        privileges: data.privileges
      }));

      // Redirect to admin dashboard
      const redirectPath = data.tenant?.subdomain 
        ? `/admin/${data.tenant.subdomain}/dashboard`
        : '/admin/dashboard';
      
      router.push(redirectPath);

      return data;
    } catch (error: any) {
      console.error('Admin login error:', error);
      dispatch(setLoginStatus('error'));
      dispatch(setLoginError(
        (error instanceof Error ? error.message : 'Admin login failed')
      ));
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout admin user
  const handleAdminLogout = async (): Promise<void> => {
    try {
      setIsLoading(true);
      dispatch(startAdminLogout());
      
      const accessToken = localStorage.getItem('adminAccessToken');
      if (accessToken) {
        try {
          // Call logout endpoint
          const response = await fetch(`${config.api.baseUrl}/api/accounts/admin-logout/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${accessToken}`,
            },
            credentials: 'include',
          });

          if (!response.ok) {
            throw new Error('Logout request failed');
          }
        } catch (error) {
          console.error('Logout endpoint error:', error);
          // Continue with local cleanup even if server logout fails
        }
      }

      // Clear all admin-related localStorage items
      const itemsToRemove = [
        'adminAccessToken',
        'adminRefreshToken',
        'adminUserData',
        'adminTenantData',
        'currentTenantId',
        'adminSession'
      ];
      
      itemsToRemove.forEach(item => localStorage.removeItem(item));

      // Reset Redux state completely
      // Reset all auth states
      dispatch(resetLoginState());
      dispatch(setLogoutStatus('success'));

      // Redirect to admin login page
      router.push('/admin/login');
    } catch (error) {
      console.error('Admin logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Check if admin session is valid
  const validateAdminSession = async (): Promise<boolean> => {
    try {
      const accessToken = localStorage.getItem('adminAccessToken');
      const adminSession = localStorage.getItem('adminSession');
      
      if (!accessToken || !adminSession) {
        dispatch(setSessionValidationStatus('error'));
        return false;
      }

      const response = await fetch(`${config.api.baseUrl}/api/accounts/validate-admin-session/`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const parsedSession = JSON.parse(adminSession);
        const updatedSession = {
          ...parsedSession,
          lastActivity: new Date().toISOString()
        };
        
        localStorage.setItem('adminSession', JSON.stringify(updatedSession));
        dispatch(setSessionValid());
        return true;
      }

      // Handle invalid session
      if (response.status === 401) {
        await handleAdminLogout(); // Force logout on invalid session
        return false;
      }

      // Session is invalid
      dispatch(setSessionExpired());
      return false;
    } catch (error) {
      console.error('Error validating admin session:', error);
      dispatch(setSessionValidationError('Failed to validate session'));
      return false;
    }
  };

  return {
    handleAdminLogin,
    handleAdminLogout,
    validateAdminSession,
    validateAdminCredentials,
    checkAdminPrivileges,
    isLoading,
    isValidatingCredentials,
    loginError,
  };
};