import { configureStore } from '@reduxjs/toolkit';
import { setupListeners } from '@reduxjs/toolkit/query';
import tenantReducer from './slices/admin-auth/tenantSlice';
import adminAuthReducer from './slices/admin-auth';
import { tenantApi } from '@/services/api/tenantApi';

export const store = configureStore({
  reducer: {
    tenant: tenantReducer,
    adminAuth: adminAuthReducer,
    [tenantApi.reducerPath]: tenantApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(tenantApi.middleware),
});

setupListeners(store.dispatch);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;