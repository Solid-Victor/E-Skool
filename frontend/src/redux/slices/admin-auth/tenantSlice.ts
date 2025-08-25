import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../store';
import { AdminTenant, TenantState } from '../../../types/admin';

// Selectors
export const selectCurrentTenant = (state: RootState) => state.tenant.currentTenant;
export const selectTenants = (state: RootState) => state.tenant.tenants;
export const selectTenantStatus = (state: RootState) => state.tenant.status;
export const selectTenantError = (state: RootState) => state.tenant.error;
export const selectTenantById = (state: RootState, tenantId: string) => 
  state.tenant.tenants.find(tenant => tenant.id === tenantId);
export const selectActiveTenants = (state: RootState) => 
  state.tenant.tenants.filter(tenant => tenant.status === 'active');
export const selectTenantsByStatus = (state: RootState, status: AdminTenant['status']) => 
  state.tenant.tenants.filter(tenant => tenant.status === status);

const initialState: TenantState = {
  currentTenant: null,
  tenants: [],
  status: 'idle',
  error: null,
};

const tenantSlice = createSlice({
  name: 'tenant',
  initialState,
  reducers: {
    setCurrentTenant: (state, action: PayloadAction<AdminTenant>) => {
      state.currentTenant = action.payload;
      state.error = null;
    },
    setTenants: (state, action: PayloadAction<AdminTenant[]>) => {
      state.tenants = action.payload;
      state.status = 'succeeded';
      state.error = null;
    },
    addTenant: (state, action: PayloadAction<AdminTenant>) => {
      state.tenants.push(action.payload);
      state.status = 'succeeded';
      state.error = null;
      // If this is the first tenant, set it as current
      if (!state.currentTenant) {
        state.currentTenant = action.payload;
      }
    },
    updateTenant: (state, action: PayloadAction<AdminTenant>) => {
      const index = state.tenants.findIndex(tenant => tenant.id === action.payload.id);
      if (index !== -1) {
        // Preserve any local state that might not be included in the update
        state.tenants[index] = {
          ...state.tenants[index],
          ...action.payload,
          updatedAt: new Date().toISOString()
        };
        // Update current tenant if it's the one being updated
        if (state.currentTenant?.id === action.payload.id) {
          state.currentTenant = state.tenants[index];
        }
        state.status = 'succeeded';
        state.error = null;
      }
    },
    removeTenant: (state, action: PayloadAction<string>) => {
      state.tenants = state.tenants.filter(tenant => tenant.id !== action.payload);
      if (state.currentTenant?.id === action.payload) {
        // Set the next available active tenant as current, or null if none exists
        state.currentTenant = state.tenants.find(t => t.status === 'active') || null;
      }
      state.status = 'succeeded';
      state.error = null;
    },
    setTenantStatus: (state, action: PayloadAction<{ id: string; status: AdminTenant['status'] }>) => {
      const tenant = state.tenants.find(t => t.id === action.payload.id);
      if (tenant) {
        tenant.status = action.payload.status;
        tenant.updatedAt = new Date().toISOString();
        // If we're deactivating the current tenant, switch to another active one
        if (state.currentTenant?.id === action.payload.id && action.payload.status !== 'active') {
          state.currentTenant = state.tenants.find(t => t.id !== action.payload.id && t.status === 'active') || null;
        }
      }
    },
    setStatus: (state, action: PayloadAction<'idle' | 'loading' | 'succeeded' | 'failed'>) => {
      state.status = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.status = action.payload ? 'failed' : state.status;
    },
    clearTenantState: (state) => {
      return initialState;
    },
    sortTenantsByName: (state) => {
      state.tenants.sort((a, b) => a.name.localeCompare(b.name));
    },
    sortTenantsByDate: (state) => {
      state.tenants.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
  },
});

export const {
  setCurrentTenant,
  setTenants,
  addTenant,
  updateTenant,
  removeTenant,
  setTenantStatus,
  setStatus,
  setError,
  clearTenantState,
  sortTenantsByName,
  sortTenantsByDate,
} = tenantSlice.actions;

// Thunk action creators
export const switchToTenant = (tenantId: string) => (dispatch: any, getState: () => RootState) => {
  const tenant = selectTenantById(getState(), tenantId);
  if (tenant) {
    if (tenant.status !== 'active') {
      dispatch(setError('Cannot switch to an inactive tenant'));
      return false;
    }
    dispatch(setCurrentTenant(tenant));
    return true;
  }
  dispatch(setError('Tenant not found'));
  return false;
};

export const updateTenantWithValidation = (tenant: Partial<AdminTenant> & { id: string }) => 
  (dispatch: any, getState: () => RootState) => {
    const existingTenant = selectTenantById(getState(), tenant.id);
    if (!existingTenant) {
      dispatch(setError('Tenant not found'));
      return false;
    }

    // Validate required fields
    if (tenant.name && tenant.name.trim().length === 0) {
      dispatch(setError('Tenant name cannot be empty'));
      return false;
    }

    if (tenant.subdomain && !/^[a-z0-9-]+$/.test(tenant.subdomain)) {
      dispatch(setError('Subdomain can only contain lowercase letters, numbers, and hyphens'));
      return false;
    }

    dispatch(updateTenant({ ...existingTenant, ...tenant }));
    return true;
  };

export default tenantSlice.reducer;
