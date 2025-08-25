export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'super_admin' | 'school_admin' | 'admin';
  permissions: string[];
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTenant {
  id: string;
  name: string;
  subdomain: string;
  email: string;
  phone?: string;
  address?: string;
  schoolType?: string;
  studentCapacity?: number;
  establishedYear?: number;
  status: 'active' | 'inactive' | 'pending' | 'suspended';
  createdAt: string;
  updatedAt: string;
}

export interface AdminTokens {
  access: string;
  refresh: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

export interface AdminSession {
  sessionId: string;
  loginTime: string;
  lastActivity: string;
  sessionType: 'admin';
  expiresAt: string;
  userAgent: string;
}

export interface AdminLoginResponse {
  user: AdminUser;
  tokens: AdminTokens;
  tenant?: AdminTenant;
}

export interface ValidateAdminResponse {
  isValid: boolean;
}

export interface CheckAdminPrivilegesResponse {
  isAdmin: boolean;
}

export type LoginStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
export type LogoutStatus = 'idle' | 'loading' | 'succeeded' | 'failed';
export type SessionValidationStatus = 'idle' | 'validating' | 'valid' | 'invalid';
