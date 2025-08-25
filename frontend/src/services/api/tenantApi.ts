import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { AdminTenant } from '@/types/admin';
import { config } from '@/config';

export const tenantApi = createApi({
  reducerPath: 'tenantApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `${config.api.baseUrl}/api/tenants/`,
    prepareHeaders: (headers) => {
      const token = localStorage.getItem('adminAccessToken');
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      headers.set('Content-Type', 'application/json');
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getTenants: builder.query<AdminTenant[], void>({
      query: () => '',
    }),
    getTenantById: builder.query<AdminTenant, string>({
      query: (id) => `${id}/`,
    }),
    createTenant: builder.mutation<AdminTenant, Partial<AdminTenant>>({
      query: (tenant) => ({
        url: '',
        method: 'POST',
        body: tenant,
      }),
    }),
    updateTenant: builder.mutation<AdminTenant, { id: string; tenant: Partial<AdminTenant> }>({
      query: ({ id, tenant }) => ({
        url: `${id}/`,
        method: 'PATCH',
        body: tenant,
      }),
    }),
    deleteTenant: builder.mutation<void, string>({
      query: (id) => ({
        url: `${id}/`,
        method: 'DELETE',
      }),
    }),
    validateSubdomain: builder.query<{ available: boolean }, string>({
      query: (subdomain) => `validate-subdomain/${subdomain}/`,
    }),
  }),
});

export const {
  useGetTenantsQuery,
  useGetTenantByIdQuery,
  useCreateTenantMutation,
  useUpdateTenantMutation,
  useDeleteTenantMutation,
  useValidateSubdomainQuery,
} = tenantApi;
