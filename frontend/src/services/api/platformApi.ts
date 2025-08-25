// services/api/platformApi.ts
import { useCallback } from 'react';
import { usePlatformAuth } from '@/hooks/authentication/usePlatformAuth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const usePlatformApi = () => {
  const { getAuthHeaders } = usePlatformAuth();

  const makeRequest = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    const headers = getAuthHeaders();
    
    const response = await fetch(`${API_BASE_URL}/platform/${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }

    return response.json();
  }, [getAuthHeaders]);

  // Platform Overview
  const getPlatformOverview = useCallback(() => makeRequest('overview/'), [makeRequest]);

  // Tenants Management
  const getTenants = useCallback((params?: {
    search?: string;
    status?: string;
    page?: number;
    page_size?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.append('search', params.search);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.page_size) searchParams.append('page_size', params.page_size.toString());

    const queryString = searchParams.toString();
    return makeRequest(`tenants/${queryString ? `?${queryString}` : ''}`);
  }, [makeRequest]);

  // Payments Overview
  const getPaymentsOverview = useCallback(() => makeRequest('payments/'), [makeRequest]);

  // Analytics
  const getAnalyticsData = useCallback(() => makeRequest('analytics/'), [makeRequest]);
  const getRevenueAnalytics = useCallback(() => makeRequest('revenue/'), [makeRequest]);

  // Activity Feed
  const getActivityFeed = useCallback(() => makeRequest('activity/'), [makeRequest]);

  // Payment Settings
  const getPaymentSettings = useCallback(() => makeRequest('payment-settings/'), [makeRequest]);
  const updatePaymentProvider = useCallback((providerId: number, data: any) => 
    makeRequest(`payment-settings/${providerId}/`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }), [makeRequest]);

  return {
    getPlatformOverview,
    getTenants,
    getPaymentsOverview,
    getAnalyticsData,
    getRevenueAnalytics,
    getActivityFeed,
    getPaymentSettings,
    updatePaymentProvider,
  };
};

// Types for platform data
export interface PlatformOverview {
  stats: {
    total_tenants: number;
    active_tenants: number;
    pending_tenants: number;
    suspended_tenants: number;
    total_revenue: number;
    monthly_revenue: number;
  };
  recent_tenants: Array<{
    id: string;
    name: string;
    status: string;
    created_at: string;
    subscription_status: string;
  }>;
  recent_payments: Array<{
    id: string;
    tenant_name: string;
    amount: number;
    status: string;
    created_at: string;
    payment_provider: string | null;
  }>;
}

export interface Tenant {
  id: string;
  name: string;
  subdomain: string;
  email: string;
  status: string;
  created_at: string;
  subscription_status: string;
  subscription_plan: string;
  student_count: number;
  total_revenue: number;
}

export interface TenantsResponse {
  tenants: Tenant[];
  pagination: {
    current_page: number;
    total_pages: number;
    total_count: number;
    has_next: boolean;
    has_previous: boolean;
  };
  summary: {
    total_tenants: number;
    active_tenants: number;
    total_revenue: number;
  };
}

export interface PaymentStats {
  total_payments: number;
  completed_payments: number;
  pending_payments: number;
  failed_payments: number;
  monthly_revenue: number;
  success_rate: number;
}

export interface PaymentsOverview {
  stats: PaymentStats;
  payments_by_provider: Array<{
    provider: string;
    total_amount: number;
    count: number;
  }>;
  recent_payments: Array<{
    id: string;
    tenant_name: string;
    amount: number;
    status: string;
    payment_provider: string | null;
    created_at: string;
  }>;
}

export interface AnalyticsData {
  revenue_growth: Array<{
    month: string;
    revenue: number;
  }>;
  tenant_growth: Array<{
    month: string;
    new_tenants: number;
  }>;
  top_tenants: Array<{
    tenant_name: string;
    total_revenue: number;
    payment_count: number;
  }>;
}

export interface RevenueAnalytics {
  revenue_by_plan: Array<{
    plan_type: string;
    total_revenue: number;
    count: number;
  }>;
  revenue_by_cycle: Array<{
    billing_cycle: string;
    total_revenue: number;
    count: number;
  }>;
  monthly_breakdown: Array<{
    month: string;
    revenue: number;
    new_tenants: number;
  }>;
}

export interface Activity {
  type: string;
  action: string;
  status: string;
  timestamp: string;
  amount?: number;
}

export interface ActivityFeed {
  activities: Activity[];
}

export interface PaymentProvider {
  id: number;
  name: string;
  is_active: boolean;
  test_mode: boolean;
  public_key: string | null;
  webhook_secret: string | null;
}

export interface PaymentSettings {
  providers: PaymentProvider[];
} 