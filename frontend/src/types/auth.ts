/**
 * Authentication related type definitions
 */

export interface AdminTokens {
  access: string;
  refresh: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: AdminRole;
  permissions: string[];
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
  avatar?: string;
}

export interface AdminSession {
  sessionId: string;
  loginTime: string;
  lastActivity: string;
  sessionType: 'admin';
  expiresAt: string;
  userAgent: string;
}

export interface AdminTenant {
  id: string;
  name: string;
  subdomain: string;
  email: string;
  phoneNumber?: string;
  address?: string;
  status: TenantStatus;
  plan?: SubscriptionPlan;
  settings?: TenantSettings;
  createdAt: string;
  updatedAt: string;
}

export type AdminRole = 'super_admin' | 'school_admin' | 'staff';

export type TenantStatus = 'active' | 'inactive' | 'suspended' | 'pending';

export type SubscriptionPlan = 'free' | 'basic' | 'premium' | 'enterprise';

export interface TenantSettings {
  theme?: {
    primaryColor?: string;
    logo?: string;
  };
  features?: {
    [key: string]: boolean;
  };
  notifications?: {
    email?: boolean;
    sms?: boolean;
  };
}

export interface AuthState {
  isAuthenticated: boolean;
  status: AuthStatus;
  user: AdminUser | null;
  tokens: AdminTokens | null;
  session: AdminSession | null;
  tenant: AdminTenant | null;
  error: AuthError | null;
}

export type AuthStatus = 
  | 'idle' 
  | 'loading' 
  | 'authenticated' 
  | 'unauthenticated' 
  | 'session_expired';

export interface AuthError {
  code: string;
  message: string;
  status?: number;
  details?: Record<string, unknown>;
}