'use client';

import { useState, useEffect, useCallback } from 'react';
import { FiUsers, FiDollarSign, FiTrendingUp, FiActivity, FiShield, FiSettings } from 'react-icons/fi';
import { Card } from '@/components/ui/card';
import { usePlatformApi, PlatformOverview } from '@/services/api/platformApi';

export default function PlatformDashboard() {
  const [overview, setOverview] = useState<PlatformOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const { getPlatformOverview } = usePlatformApi();

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getPlatformOverview();
      setOverview(data);
      setError(null);
    } catch (err) {
      setError('Failed to load platform overview');
      console.error('Error fetching platform overview:', err);
    } finally {
      setLoading(false);
    }
  }, [getPlatformOverview]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-red-600 mb-2">⚠️</div>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!overview) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-gray-600">No data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Platform Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your platform.</p>
        </div>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <FiSettings className="inline mr-2" />
            Settings
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Tenants</p>
              <p className="text-2xl font-bold text-gray-900">{overview.stats.total_tenants}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <FiUsers className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              +{overview.stats.active_tenants} active
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(overview.stats.total_revenue)}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <FiDollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              +{formatCurrency(overview.stats.monthly_revenue)} this month
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">45,000</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <FiActivity className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-purple-600">
              Across all schools
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(overview.stats.monthly_revenue)}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
              <FiTrendingUp className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-yellow-600">
              +12% from last month
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Tenants</p>
              <p className="text-2xl font-bold text-gray-900">{overview.stats.active_tenants}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <FiShield className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              {((overview.stats.active_tenants / overview.stats.total_tenants) * 100).toFixed(1)}% active rate
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
              <p className="text-2xl font-bold text-gray-900">{overview.stats.pending_tenants || 0}</p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <FiSettings className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-orange-600">
              Require attention
            </span>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Tenant Activity</h3>
          <div className="space-y-4">
            {overview.recent_tenants.slice(0, 3).map((tenant, index) => (
              <div key={tenant.id} className="flex items-center space-x-3">
                <div className={`w-2 h-2 rounded-full ${
                  tenant.status === 'active' ? 'bg-green-500' : 
                  tenant.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{tenant.name}</p>
                  <p className="text-xs text-gray-500">
                    {tenant.subscription_status === 'active' ? 'Active subscription' : 
                     tenant.subscription_status === 'expired' ? 'Subscription expired' : 
                     'New registration'}
                  </p>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(tenant.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
              <div className="flex items-center space-x-3">
                <FiUsers className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium">Manage Tenants</p>
                  <p className="text-sm text-gray-500">View and manage all schools</p>
                </div>
              </div>
            </button>
            <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
              <div className="flex items-center space-x-3">
                <FiDollarSign className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium">Payment Settings</p>
                  <p className="text-sm text-gray-500">Configure payment providers</p>
                </div>
              </div>
            </button>
            <button className="w-full text-left p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
              <div className="flex items-center space-x-3">
                <FiTrendingUp className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="font-medium">View Analytics</p>
                  <p className="text-sm text-gray-500">Platform performance metrics</p>
                </div>
              </div>
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
} 