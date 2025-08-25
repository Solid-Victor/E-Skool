// hooks/authentication/usePlatformAuth.ts
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface PlatformUser {
  id: string;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'platform_owner' | 'platform_admin';
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
}

interface PlatformAuthState {
  user: PlatformUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface AuthTokens {
  access: string;
  refresh: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const usePlatformAuth = () => {
  const [authState, setAuthState] = useState<PlatformAuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
  });

  const router = useRouter();

  // Check if user is authenticated on mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      console.log('usePlatformAuth - checkAuthStatus called');
      const token = localStorage.getItem('platform_access_token');
      console.log('usePlatformAuth - Token from localStorage:', token ? 'Found' : 'Not found');
      
      if (!token) {
        console.log('usePlatformAuth - No token found, setting unauthenticated state');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return;
      }

      console.log('usePlatformAuth - Making profile API call');
      const response = await fetch(`${API_BASE_URL}/accounts/platform/profile/`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('usePlatformAuth - Profile API response status:', response.status);

      if (response.ok) {
        const user = await response.json();
        console.log('usePlatformAuth - Profile API successful, user:', user.username);
        setAuthState({
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });
      } else {
        console.log('usePlatformAuth - Profile API failed, clearing tokens');
        // Token is invalid, clear it
        localStorage.removeItem('platform_access_token');
        localStorage.removeItem('platform_refresh_token');
        setAuthState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      }
    } catch (error) {
      console.error('usePlatformAuth - Auth check failed:', error);
      setAuthState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: 'Authentication check failed',
      });
    }
  };

  const login = async (credentials: LoginCredentials): Promise<boolean> => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));

      const response = await fetch(`${API_BASE_URL}/accounts/platform/login/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();

      if (response.ok) {
        const { user, tokens } = data;
        
        // Store tokens
        localStorage.setItem('platform_access_token', tokens.access);
        localStorage.setItem('platform_refresh_token', tokens.refresh);

        setAuthState({
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });

        // Redirect to platform dashboard
        router.push('/dashboard');
        return true;
      } else {
        setAuthState(prev => ({
          ...prev,
          isLoading: false,
          error: data.error || 'Login failed',
        }));
        return false;
      }
    } catch (error) {
      console.error('Login failed:', error);
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: 'Network error during login',
      }));
      return false;
    }
  };

  const logout = () => {
    // Clear tokens
    localStorage.removeItem('platform_access_token');
    localStorage.removeItem('platform_refresh_token');

    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });

    // Redirect to platform login
    router.push('/platform');
  };

  const refreshToken = async (): Promise<boolean> => {
    try {
      const refreshToken = localStorage.getItem('platform_refresh_token');
      if (!refreshToken) {
        return false;
      }

      const response = await fetch(`${API_BASE_URL}/accounts/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      if (response.ok) {
        const { access } = await response.json();
        localStorage.setItem('platform_access_token', access);
        return true;
      } else {
        // Refresh failed, clear tokens
        localStorage.removeItem('platform_access_token');
        localStorage.removeItem('platform_refresh_token');
        return false;
      }
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  };

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem('platform_access_token');
    return {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  }, []);

  return {
    ...authState,
    login,
    logout,
    refreshToken,
    getAuthHeaders,
    checkAuthStatus,
  };
}; 