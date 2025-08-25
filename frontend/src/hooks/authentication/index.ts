// Authentication hooks for the application
import { signInSchema } from "@/components/forms/sign-in/schema"
import { SignUpSchema } from "@/components/forms/sign-up/schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"
import { config } from '@/config'

// Import individual hooks
import { useSchoolRegistration as useSchoolRegistrationHook } from './useSchoolRegistration'
import { useAdminLogin as useAdminLoginHook } from './useAdminLogin'


export { useAdminLogin } from './useAdminLogin';
export { useSchoolRegistration } from './useSchoolRegistration'

// Custom authentication API functions
const loginUser = async (email: string, password: string, subdomain?: string) => {
  try {
    // Prepare the login payload
    const loginPayload: any = { email, password };
    
    // Add subdomain if provided
    if (subdomain) {
      loginPayload.subdomain = subdomain;
    }
    
    const response = await fetch(`${config.api.baseUrl}/accounts/login/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(loginPayload),
      credentials: 'include',
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        // If response is not JSON
        throw new Error(`Authentication failed with status: ${response.status}`);
      }
      throw new Error(errorData.error || errorData.detail || errorData.message || 'Authentication failed');
    }

    const data = await response.json();
    
    // Store tokens in localStorage
    localStorage.setItem('accessToken', data.tokens.access);
    localStorage.setItem('refreshToken', data.tokens.refresh);
    localStorage.setItem('userData', JSON.stringify(data.user));
    
    // Store tenant info if available
    if (data.user.tenant) {
      localStorage.setItem('tenantId', data.user.tenant);
    }
    
    return data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

// Register user function
const registerUser = async (userData: z.infer<typeof SignUpSchema>) => {
  try {
    const response = await fetch(`${config.api.baseUrl}/accounts/register/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
      credentials: 'include',
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || errorData.detail || 'Registration failed');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

// Logout function
const logoutUser = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    
    if (accessToken) {
      await fetch(`${config.api.baseUrl}/accounts/logout/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
    }

    // Clear localStorage
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('tenantId');
    localStorage.removeItem('adminEmail');
    localStorage.removeItem('schoolData');
    
  } catch (error) {
    console.error('Logout error:', error);
    // Still clear localStorage even if API call fails
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('tenantId');
    localStorage.removeItem('adminEmail');
    localStorage.removeItem('schoolData');
  }
};

// Regular user sign-in hook
export const useAuthSignin = () => {
  const {
    register,
    formState: { errors },
    reset,
    handleSubmit,
  } = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
    mode: "onBlur",
  });
  
  const router = useRouter();
  const [authError, setAuthError] = useState<string | null>(null);

  const { mutate: InitiateLoginFlow, isPending } = useMutation({
    mutationFn: async ({
      email,
      password,
      subdomain,
    }: {
      email: string;
      password: string;
      subdomain?: string;
    }) => {
      try {
        setAuthError(null);
        const result = await loginUser(email, password, subdomain);
        reset();
        toast("Success", {
          description: "Welcome back!",
        });
        
        // Determine the appropriate redirect path based on user type and subdomain
        let redirectPath = '/dashboard'; // Default to platform dashboard
        
        // If there's a subdomain, redirect to tenant dashboard
        if (subdomain) {
          redirectPath = '/school-dashboard';
        } else {
          // Check if user data indicates tenant user
          const userData = result.user;
          if (userData && userData.tenant) {
            redirectPath = '/school-dashboard';
          }
        }
        
        // Override with URL parameter if provided
        const urlRedirect = new URLSearchParams(window.location.search).get('redirect');
        if (urlRedirect) {
          redirectPath = urlRedirect;
        }
        
        router.push(redirectPath);
        return result;
      } catch (error: any) {
        const errorMessage = error.message || "Email/password is incorrect. Please try again.";
        setAuthError(errorMessage);
        toast("Error", {
          description: errorMessage,
        });
        throw error;
      }
    },
  });

  const onAuthenticatedUser = handleSubmit(async (values) => {
    console.log('onAuthenticatedUser called with values:', values);
    
    // Check if there's a tenant/subdomain parameter in the URL
    const urlParams = new URLSearchParams(window.location.search);
    let subdomain = urlParams.get('tenant');
    
    // If no subdomain in URL params, try to extract from hostname
    if (!subdomain && typeof window !== 'undefined') {
      const hostname = window.location.hostname;
      console.log('Current hostname:', hostname);
      const parts = hostname.split('.');
      console.log('Hostname parts:', parts);
      if (parts.length > 2 && parts[0] !== 'localhost') {
        subdomain = parts[0];
      } else if (parts.length === 2 && parts[0] !== 'localhost') {
        // Handle case like "mirriam-and-sons-schools.localhost"
        subdomain = parts[0];
      }
    }
    
    console.log('Detected subdomain:', subdomain);
    
    // Pass subdomain if available
    InitiateLoginFlow({ 
      email: values.email, 
      password: values.password,
      subdomain: subdomain || undefined
    });
  });

  return {
    onAuthenticatedUser,
    isPending,
    register,
    errors,
    authError,
  };
};

// Regular user sign-up hook
export const useAuthSignup = () => {
  const {
    register,
    formState: { errors },
    reset,
    handleSubmit,
  } = useForm<z.infer<typeof SignUpSchema>>({
    resolver: zodResolver(SignUpSchema),
    mode: "onBlur",
  });
  
  const router = useRouter();
  const [authError, setAuthError] = useState<string | null>(null);

  const { mutate: InitiateSignupFlow, isPending } = useMutation({
    mutationFn: async (userData: z.infer<typeof SignUpSchema>) => {
      try {
        setAuthError(null);
        const result = await registerUser(userData);
        reset();
        toast("Success", {
          description: "Account created successfully! Please check your email to verify your account.",
        });
        router.push("/verify-email");
        return result;
      } catch (error: any) {
        const errorMessage = error.message || "Registration failed. Please try again.";
        setAuthError(errorMessage);
        toast("Error", {
          description: errorMessage,
        });
        throw error;
      }
    },
  });

  const onCreateUser = handleSubmit(async (values) => {
    InitiateSignupFlow(values);
  });

  return {
    onCreateUser,
    isPending,
    register,
    errors,
    authError,
  };
};

// Logout hook
export const useAuthLogout = () => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const { mutate: handleLogout, isPending } = useMutation({
    mutationFn: async () => {
      setIsLoading(true);
      try {
        await logoutUser();
        toast("Success", {
          description: "You have been logged out successfully.",
        });
        router.push("/");
      } catch (error: any) {
        toast("Error", {
          description: "Logout failed, but local session has been cleared.",
        });
        router.push("/");
      } finally {
        setIsLoading(false);
      }
    },
  });

  return {
    handleLogout,
    isPending: isPending || isLoading,
  };
};

// Token refresh utility
export const refreshToken = async () => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await fetch(`${config.api.baseUrl}/api/accounts/token/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh: refreshToken }),
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Token refresh failed');
    }

    const data = await response.json();
    
    // Update tokens in localStorage
    localStorage.setItem('accessToken', data.access);
    if (data.refresh) {
      localStorage.setItem('refreshToken', data.refresh);
    }
    
    return data.access;
  } catch (error) {
    console.error('Token refresh error:', error);
    // Clear tokens if refresh fails
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userData');
    throw error;
  }
};

// Check authentication status
export const useAuthStatus = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);

  const checkAuthStatus = async () => {
    try {
      const accessToken = localStorage.getItem('accessToken');
      const userData = localStorage.getItem('userData');
      
      if (!accessToken || !userData) {
        setIsAuthenticated(false);
        setUser(null);
        return;
      }

      // Verify token is still valid
      const response = await fetch(`${config.api.baseUrl}/api/accounts/verify-token/`, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        setIsAuthenticated(true);
        setUser(JSON.parse(userData));
      } else {
        // Try to refresh token
        try {
          await refreshToken();
          setIsAuthenticated(true);
          setUser(JSON.parse(userData));
        } catch (refreshError) {
          setIsAuthenticated(false);
          setUser(null);
        }
      }
    } catch (error) {
      console.error('Auth status check error:', error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isAuthenticated,
    isLoading,
    user,
    checkAuthStatus,
  };
};