import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { AdminUser, AdminTenant, AdminTokens, AdminSession } from '@/types/admin';
import { RootState } from '../../store';

// Selectors
export const selectAdminAuth = (state: RootState) => state.adminAuth;
export const selectIsAdminAuthenticated = (state: RootState) => state.adminAuth.isAdminAuthenticated;
export const selectAdminUser = (state: RootState) => state.adminAuth.adminUser;
export const selectAdminTokens = (state: RootState) => state.adminAuth.adminTokens;
export const selectCurrentAdminTenant = (state: RootState) => state.adminAuth.currentAdminTenant;
export const selectAdminSession = (state: RootState) => state.adminAuth.adminSession;
export const selectAdminPrivileges = (state: RootState) => state.adminAuth.adminPrivileges;
export const selectHasFullAccess = (state: RootState) => state.adminAuth.hasFullAccess;
export const selectAccessibleTenants = (state: RootState) => state.adminAuth.accessibleTenants;
export const selectLoginStatus = (state: RootState) => state.adminAuth.loginStatus;
export const selectRegistrationStatus = (state: RootState) => state.adminAuth.registrationStatus;
export const selectLogoutStatus = (state: RootState) => state.adminAuth.logoutStatus;
export const selectLoginError = (state: RootState) => state.adminAuth.loginError;
export const selectRegistrationError = (state: RootState) => state.adminAuth.registrationError;
export const selectLastError = (state: RootState) => state.adminAuth.lastError;
export const selectLastSuccessMessage = (state: RootState) => state.adminAuth.lastSuccessMessage;

interface AdminAuthState {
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

const initialState: AdminAuthState = {
  isAdminAuthenticated: false,
  adminUser: null,
  adminTokens: null,
  currentAdminTenant: null,
  adminSession: null,
  adminPrivileges: [],
  hasFullAccess: false,
  accessibleTenants: [],
  loginStatus: 'idle',
  registrationStatus: 'idle',
  logoutStatus: 'idle',
  isLoggingIn: false,
  isRegistering: false,
  isLoggingOut: false,
  loginError: null,
  registrationError: null,
  logoutError: null,
  lastError: null,
  lastSuccessMessage: null,
};

const adminAuthSlice = createSlice({
  name: 'adminAuth',
  initialState,
  reducers: {
    setLoginStatus: (state, action: PayloadAction<'idle' | 'pending' | 'success' | 'error'>) => {
      state.loginStatus = action.payload;
      state.isLoggingIn = action.payload === 'pending';
    },
    setLoginError: (state, action: PayloadAction<string | null>) => {
      state.loginError = action.payload;
      state.lastError = action.payload;
    },
    setAdminLoginSuccess: (state, action: PayloadAction<{
      user: AdminUser;
      tokens: AdminTokens;
      session: AdminSession;
      tenant?: AdminTenant;
      privileges?: string[];
    }>) => {
      state.isAdminAuthenticated = true;
      state.adminUser = action.payload.user;
      state.adminTokens = action.payload.tokens;
      state.adminSession = action.payload.session;
      state.currentAdminTenant = action.payload.tenant || null;
      state.adminPrivileges = action.payload.privileges || [];
      state.loginStatus = 'success';
      state.isLoggingIn = false;
      state.loginError = null;
    },
    resetLoginState: (state) => {
      return { ...initialState };
    },
    startAdminLogout: (state) => {
      state.logoutStatus = 'pending';
      state.isLoggingOut = true;
    },
    setLogoutStatus: (state, action: PayloadAction<'idle' | 'pending' | 'success' | 'error'>) => {
      state.logoutStatus = action.payload;
      state.isLoggingOut = action.payload === 'pending';
    },
    setSessionValidationStatus: (state, action: PayloadAction<'idle' | 'pending' | 'success' | 'error'>) => {
      state.loginStatus = action.payload;
    },
    setSessionValidationError: (state, action: PayloadAction<string>) => {
      state.lastError = action.payload;
    },
    setSessionExpired: (state) => {
      state.isAdminAuthenticated = false;
      state.adminSession = null;
    },
    setSessionValid: (state) => {
      state.isAdminAuthenticated = true;
    },
    updateAdminSession: (state, action: PayloadAction<Partial<AdminSession>>) => {
      if (state.adminSession) {
        state.adminSession = { ...state.adminSession, ...action.payload };
      }
    },
    validateState: (state) => {
      // Validate session and token expiry
      if (state.adminSession) {
        const expiryTime = new Date(state.adminSession.expiresAt).getTime();
        if (Date.now() > expiryTime) {
          state.isAdminAuthenticated = false;
          state.adminSession = null;
          state.adminTokens = null;
        }
      }
    },
    // Registration reducers
    setRegistrationStatus: (state, action: PayloadAction<'idle' | 'pending' | 'success' | 'error'>) => {
      state.registrationStatus = action.payload;
      state.isRegistering = action.payload === 'pending';
    },
    setRegistrationError: (state, action: PayloadAction<string | null>) => {
      state.registrationError = action.payload;
      state.lastError = action.payload;
    },
    setRegistrationSuccess: (state, action: PayloadAction<{
      user: AdminUser;
      tenant: AdminTenant;
      tokens: AdminTokens;
    }>) => {
      state.isAdminAuthenticated = true;
      state.adminUser = action.payload.user;
      state.adminTokens = action.payload.tokens;
      state.currentAdminTenant = action.payload.tenant;
      state.registrationStatus = 'success';
      state.isRegistering = false;
      state.registrationError = null;
    },
    // Admin privileges management
    setAdminPrivileges: (state, action: PayloadAction<string[]>) => {
      state.adminPrivileges = action.payload;
      state.hasFullAccess = action.payload.includes('full_access');
    },
    // Accessible tenants management
    setAccessibleTenants: (state, action: PayloadAction<AdminTenant[]>) => {
      state.accessibleTenants = action.payload;
    },
    addAccessibleTenant: (state, action: PayloadAction<AdminTenant>) => {
      state.accessibleTenants.push(action.payload);
    },
    removeAccessibleTenant: (state, action: PayloadAction<string>) => {
      state.accessibleTenants = state.accessibleTenants.filter(
        tenant => tenant.id !== action.payload
      );
    },
    // Success message handling
    setSuccessMessage: (state, action: PayloadAction<string>) => {
      state.lastSuccessMessage = action.payload;
    },
    clearSuccessMessage: (state) => {
      state.lastSuccessMessage = null;
    },
    emergencyReset: () => initialState,
  },
});

export const {
  setLoginStatus,
  setLoginError,
  setAdminLoginSuccess,
  resetLoginState,
  startAdminLogout,
  setLogoutStatus,
  setSessionValidationStatus,
  setSessionValidationError,
  setSessionExpired,
  setSessionValid,
  updateAdminSession,
  validateState,
  // New registration actions
  setRegistrationStatus,
  setRegistrationError,
  setRegistrationSuccess,
  // Admin privileges actions
  setAdminPrivileges,
  // Accessible tenants actions
  setAccessibleTenants,
  addAccessibleTenant,
  removeAccessibleTenant,
  // Success message actions
  setSuccessMessage,
  clearSuccessMessage,
  // Reset action
  emergencyReset,
} = adminAuthSlice.actions;

// Thunk action creators
export const registerAdmin = (
  registrationData: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    tenantData: Partial<AdminTenant>;
  }
) => async (dispatch: any) => {
  try {
    dispatch(setRegistrationStatus('pending'));
    // Registration logic would go here...
    // After successful registration:
    // dispatch(setRegistrationSuccess({ user, tenant, tokens }));
    return true;
  } catch (error: any) {
    dispatch(setRegistrationStatus('error'));
    dispatch(setRegistrationError(error.message));
    return false;
  }
};

export const updateAdminPrivileges = (
  userId: string,
  privileges: string[]
) => async (dispatch: any) => {
  try {
    dispatch(setAdminPrivileges(privileges));
    dispatch(setSuccessMessage('Admin privileges updated successfully'));
    return true;
  } catch (error: any) {
    dispatch(setError(error.message));
    return false;
  }
};

export default adminAuthSlice.reducer;

export const setError = (message: string) => (dispatch: any) => {
    dispatch(setLoginError(message));
    dispatch(setRegistrationError(message));
    return false;
};

// Thunk action for handling admin login
export const adminLogin = (loginData: {
    email: string;
    password: string;
    subdomain?: string;
}) => async (dispatch: any) => {
    try {
        dispatch(setLoginStatus('pending'));
        // Login logic will be handled in the hook
        return true;
    } catch (error: any) {
        dispatch(setLoginStatus('error'));
        dispatch(setError(error.message));
        return false;
    }
};

// Thunk action for handling admin logout
export const adminLogout = () => async (dispatch: any) => {
    try {
        dispatch(startAdminLogout());
        // Logout logic will be handled in the hook
        dispatch(setLogoutStatus('success'));
        dispatch(resetLoginState());
        return true;
    } catch (error: any) {
        dispatch(setLogoutStatus('error'));
        dispatch(setError(error.message));
        return false;
    }
};

// Thunk action for validating admin session
export const validateAdminSession = () => async (dispatch: any) => {
    try {
        dispatch(setSessionValidationStatus('pending'));
        // Session validation logic will be handled in the hook
        return true;
    } catch (error: any) {
        dispatch(setSessionValidationStatus('error'));
        dispatch(setSessionValidationError(error.message));
        return false;
    }
};