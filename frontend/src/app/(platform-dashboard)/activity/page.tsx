'use client';

import { useState, useEffect } from 'react';
import { FiActivity, FiClock, FiUser, FiDollarSign, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { Card } from '@/components/ui/card';

interface Activity {
  id: string;
  type: 'payment' | 'tenant' | 'system' | 'user';
  action: string;
  description: string;
  tenant?: string;
  user?: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error' | 'info';
  amount?: number;
}

export default function ActivityPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    // Fetch activity data
    const fetchActivities = async () => {
      try {
        // TODO: Replace with actual API call
        const mockActivities = [
          {
            id: '1',
            type: 'payment',
            action: 'Payment Completed',
            description: 'St. Mary\'s School completed Pro plan subscription payment',
            tenant: 'St. Mary\'s School',
            user: 'admin@stmarys.com',
            timestamp: '2024-03-15T10:30:00Z',
            status: 'success',
            amount: 270000,
          },
          {
            id: '2',
            type: 'tenant',
            action: 'Tenant Registered',
            description: 'New tenant "Royal College" registered for Custom plan',
            tenant: 'Royal College',
            user: 'admin@royalcollege.com',
            timestamp: '2024-03-15T09:15:00Z',
            status: 'info',
          },
          {
            id: '3',
            type: 'payment',
            action: 'Payment Failed',
            description: 'Grace Academy payment failed due to insufficient funds',
            tenant: 'Grace Academy',
            user: 'admin@graceacademy.com',
            timestamp: '2024-03-15T08:45:00Z',
            status: 'error',
            amount: 135000,
          },
          {
            id: '4',
            type: 'system',
            action: 'System Maintenance',
            description: 'Scheduled maintenance completed successfully',
            user: 'system',
            timestamp: '2024-03-15T07:30:00Z',
            status: 'success',
          },
          {
            id: '5',
            type: 'user',
            action: 'User Login',
            description: 'Admin user logged in from new device',
            user: 'admin@company.com',
            timestamp: '2024-03-15T06:20:00Z',
            status: 'warning',
          },
          {
            id: '6',
            type: 'payment',
            action: 'Payment Pending',
            description: 'Excellence Academy payment is pending verification',
            tenant: 'Excellence Academy',
            user: 'admin@excellence.com',
            timestamp: '2024-03-15T05:10:00Z',
            status: 'warning',
            amount: 135000,
          },
        ];
        setActivities(mockActivities);
      } catch (error) {
        console.error('Error fetching activities:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  const filteredActivities = activities.filter(activity => {
    if (filter === 'all') return true;
    return activity.type === filter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-100 text-green-800';
      case 'warning':
        return 'bg-yellow-100 text-yellow-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      case 'info':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'payment':
        return <FiDollarSign className="h-4 w-4" />;
      case 'tenant':
        return <FiUser className="h-4 w-4" />;
      case 'system':
        return <FiActivity className="h-4 w-4" />;
      case 'user':
        return <FiUser className="h-4 w-4" />;
      default:
        return <FiActivity className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <FiCheckCircle className="h-4 w-4 text-green-600" />;
      case 'warning':
        return <FiAlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'error':
        return <FiAlertCircle className="h-4 w-4 text-red-600" />;
      case 'info':
        return <FiActivity className="h-4 w-4 text-blue-600" />;
      default:
        return <FiActivity className="h-4 w-4 text-gray-600" />;
    }
  };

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Platform Activity</h1>
          <p className="text-gray-600">Real-time monitoring of all platform activities</p>
        </div>
        <div className="flex space-x-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Activities</option>
            <option value="payment">Payments</option>
            <option value="tenant">Tenants</option>
            <option value="system">System</option>
            <option value="user">Users</option>
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Export Logs
          </button>
        </div>
      </div>

      {/* Activity Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Activities</p>
              <p className="text-2xl font-bold text-gray-900">{activities.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <FiActivity className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-blue-600">
              Last 24 hours
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Payment Activities</p>
              <p className="text-2xl font-bold text-gray-900">
                {activities.filter(a => a.type === 'payment').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <FiDollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              Payment events
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {Math.round((activities.filter(a => a.status === 'success').length / activities.length) * 100)}%
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <FiCheckCircle className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              Successful operations
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(activities.map(a => a.user)).size}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <FiUser className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-purple-600">
              Unique users
            </span>
          </div>
        </Card>
      </div>

      {/* Activity Feed */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Recent Activities</h3>
        <div className="space-y-4">
          {filteredActivities.map((activity) => (
            <div key={activity.id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  {getTypeIcon(activity.type)}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(activity.status)}`}>
                      {activity.status}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <FiClock className="h-4 w-4" />
                    <span>{new Date(activity.timestamp).toLocaleString()}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                  {activity.tenant && (
                    <span>Tenant: {activity.tenant}</span>
                  )}
                  {activity.user && activity.user !== 'system' && (
                    <span>User: {activity.user}</span>
                  )}
                  {activity.amount && (
                    <span>Amount: {formatCurrency(activity.amount)}</span>
                  )}
                </div>
              </div>
              <div className="flex-shrink-0">
                {getStatusIcon(activity.status)}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Activity Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity by Type</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiDollarSign className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-gray-700">Payments</span>
              </div>
              <span className="text-sm font-bold text-gray-900">
                {activities.filter(a => a.type === 'payment').length}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiUser className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Tenants</span>
              </div>
              <span className="text-sm font-bold text-gray-900">
                {activities.filter(a => a.type === 'tenant').length}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiActivity className="h-5 w-5 text-purple-600" />
                <span className="text-sm font-medium text-gray-700">System</span>
              </div>
              <span className="text-sm font-bold text-gray-900">
                {activities.filter(a => a.type === 'system').length}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiUser className="h-5 w-5 text-orange-600" />
                <span className="text-sm font-medium text-gray-700">Users</span>
              </div>
              <span className="text-sm font-bold text-gray-900">
                {activities.filter(a => a.type === 'user').length}
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity by Status</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiCheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-gray-700">Success</span>
              </div>
              <span className="text-sm font-bold text-gray-900">
                {activities.filter(a => a.status === 'success').length}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiAlertCircle className="h-5 w-5 text-yellow-600" />
                <span className="text-sm font-medium text-gray-700">Warning</span>
              </div>
              <span className="text-sm font-bold text-gray-900">
                {activities.filter(a => a.status === 'warning').length}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiAlertCircle className="h-5 w-5 text-red-600" />
                <span className="text-sm font-medium text-gray-700">Error</span>
              </div>
              <span className="text-sm font-bold text-gray-900">
                {activities.filter(a => a.status === 'error').length}
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FiActivity className="h-5 w-5 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Info</span>
              </div>
              <span className="text-sm font-bold text-gray-900">
                {activities.filter(a => a.status === 'info').length}
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
} 