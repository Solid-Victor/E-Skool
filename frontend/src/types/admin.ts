// Admin User Interface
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

// Admin Tenant Interface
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

// Admin Tokens Interface
export interface AdminTokens {
  access: string;
  refresh: string;
  expiresIn: number;
  tokenType: 'Bearer';
}

// Admin Session Interface
export interface AdminSession {
  sessionId: string;
  loginTime: string;
  lastActivity: string;
  sessionType: 'admin';
  expiresAt: string;
  userAgent: string;
}

// Admin API Response Interfaces
export interface ValidateAdminResponse {
  isValid: boolean;
}

export interface CheckAdminPrivilegesResponse {
  isAdmin: boolean;
}

export interface AdminLoginResponse {
  user: AdminUser;
  tenant?: AdminTenant;
  tokens: AdminTokens;
  session?: AdminSession;
  privileges?: string[];
}

// Admin Form Interfaces
export interface AdminLoginForm {
  email: string;
  password: string;
  tenantId?: string;
}

// Admin State Interfaces
export interface AdminAuthState {
  isAdminAuthenticated: boolean;
  adminUser: AdminUser | null;
  adminTokens: AdminTokens | null;
  currentAdminTenant: AdminTenant | null;
  adminSession: AdminSession | null;
  adminPrivileges: string[];
  hasFullAccess: boolean;
  accessibleTenants: AdminTenant[];
  loginStatus: 'idle' | 'pending' | 'success' | 'error';
  registrationStatus: 'idle' | 'pending' | 'success' | 'error';
  logoutStatus: 'idle' | 'pending' | 'success' | 'error';
  isLoggingIn: boolean;
  isRegistering: boolean;
  isLoggingOut: boolean;
  loginError: string | null;
  registrationError: string | null;
  logoutError: string | null;
  lastError: string | null;
  lastSuccessMessage: string | null;
}

export interface TenantState {
  currentTenant: AdminTenant | null;
  tenants: AdminTenant[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}
