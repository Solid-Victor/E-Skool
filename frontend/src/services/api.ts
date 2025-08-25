import { config } from '@/config';

/**
 * Checks the status of a tenant registration by subdomain
 */
export const checkTenantStatus = async (subdomain: string) => {
  try {
    const response = await fetch(`${config.api.baseUrl}/api/tenants/status/${subdomain}/`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      // Try to parse as JSON, but handle non-JSON responses
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.detail || 'Failed to check tenant status');
      } else {
        // Handle HTML or other non-JSON responses
        const text = await response.text();
        console.error('Non-JSON error response:', text);
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }
    }

    return await response.json();
  } catch (error) {
    console.error('Status check error:', error);
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error('An unexpected error occurred');
    }
  }
};

/**
 * Registers a new tenant (school) with the system
 */
export const registerTenant = async (tenantData: any) => {
  try {
    console.log('API Request payload:', JSON.stringify(tenantData));
    
    const response = await fetch(`${config.api.baseUrl}/api/tenants/register/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(tenantData),
      credentials: 'include',
    });

    console.log('Response status:', response.status, response.statusText);
    
    // Log all response headers for debugging
    const headers: Record<string, string> = {};
    response.headers.forEach((value, key) => {
      headers[key] = value;
    });
    console.log('Response headers:', headers);

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Registration error details:', errorData);
      
      // Format error message based on the structure
      if (errorData.details) {
        const errorMessages = [];
        for (const [field, errors] of Object.entries(errorData.details)) {
          if (Array.isArray(errors)) {
            errorMessages.push(`${field}: ${errors.join(', ')}`);
          } else {
            errorMessages.push(`${field}: ${errors}`);
          }
        }
        throw new Error(errorMessages.join('; '));
      }
      
      throw new Error(errorData.message || errorData.error || 'Failed to register tenant');
    }

    return await response.json();
  } catch (error) {
    console.error('Registration error:', error);
    throw error;
  }
};

/**
 * Authenticates a user and returns a JWT token
 */
export const loginUser = async (email: string, password: string) => {
  try {
    const response = await fetch(`/api/accounts/token/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      // Try to parse as JSON, but handle non-JSON responses
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.detail || 'Authentication failed');
      } else {
        // Handle HTML or other non-JSON responses
        const text = await response.text();
        console.error('Non-JSON error response:', text);
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }
    }

    return await response.json();
  } catch (error) {
    console.error('Login error:', error);
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error('An unexpected error occurred');
    }
  }
};

/**
 * Refreshes an authentication token
 */
export const refreshToken = async (refresh: string) => {
  try {
    const response = await fetch(`/api/accounts/token/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh }),
    });

    if (!response.ok) {
      // Try to parse as JSON, but handle non-JSON responses
      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        throw new Error(errorData.message || errorData.detail || 'Failed to refresh token');
      } else {
        // Handle HTML or other non-JSON responses
        const text = await response.text();
        console.error('Non-JSON error response:', text);
        throw new Error(`Server error: ${response.status} ${response.statusText}`);
      }
    }

    return await response.json();
  } catch (error) {
    console.error('Token refresh error:', error);
    if (error instanceof Error) {
      throw error;
    } else {
      throw new Error('An unexpected error occurred');
    }
  }
}; 