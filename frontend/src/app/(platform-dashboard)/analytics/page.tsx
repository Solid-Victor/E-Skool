'use client';

import { useState, useEffect } from 'react';
import { FiTrendingUp, FiUsers, FiDollarSign, FiActivity, FiBarChart2 } from 'react-icons/fi';
import { Card } from '@/components/ui/card';

interface AnalyticsData {
  revenueGrowth: number;
  tenantGrowth: number;
  studentGrowth: number;
  conversionRate: number;
  monthlyData: {
    month: string;
    revenue: number;
    tenants: number;
    students: number;
  }[];
  topTenants: {
    name: string;
    revenue: number;
    students: number;
    growth: number;
  }[];
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData>({
    revenueGrowth: 0,
    tenantGrowth: 0,
    studentGrowth: 0,
    conversionRate: 0,
    monthlyData: [],
    topTenants: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch analytics data
    const fetchAnalytics = async () => {
      try {
        // TODO: Replace with actual API call
        const mockAnalytics = {
          revenueGrowth: 23.5,
          tenantGrowth: 15.2,
          studentGrowth: 28.7,
          conversionRate: 68.4,
          monthlyData: [
            { month: 'Jan', revenue: 8500000, tenants: 120, students: 18000 },
            { month: 'Feb', revenue: 9200000, tenants: 135, students: 21000 },
            { month: 'Mar', revenue: 10500000, tenants: 142, students: 24000 },
            { month: 'Apr', revenue: 9800000, tenants: 138, students: 22000 },
            { month: 'May', revenue: 11200000, tenants: 145, students: 26000 },
            { month: 'Jun', revenue: 12500000, tenants: 156, students: 29000 },
          ],
          topTenants: [
            { name: 'St. Mary\'s School', revenue: 270000, students: 450, growth: 12.5 },
            { name: 'Grace Academy', revenue: 135000, students: 180, growth: 8.3 },
            { name: 'Royal College', revenue: 450000, students: 320, growth: 15.7 },
            { name: 'Excellence Academy', revenue: 135000, students: 120, growth: 5.2 },
            { name: 'Premier School', revenue: 320000, students: 280, growth: 18.9 },
          ],
        };
        setAnalytics(mockAnalytics);
      } catch (error) {
        console.error('Error fetching analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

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
          <h1 className="text-3xl font-bold text-gray-900">Platform Analytics</h1>
          <p className="text-gray-600">Comprehensive insights into your platform performance</p>
        </div>
        <div className="flex space-x-3">
          <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option>Last 6 Months</option>
            <option>Last Year</option>
            <option>Last 2 Years</option>
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Export Report
          </button>
        </div>
      </div>

      {/* Growth Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Revenue Growth</p>
              <p className="text-2xl font-bold text-gray-900">+{analytics.revenueGrowth}%</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <FiTrendingUp className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              vs last period
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tenant Growth</p>
              <p className="text-2xl font-bold text-gray-900">+{analytics.tenantGrowth}%</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <FiUsers className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-blue-600">
              new schools joined
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Student Growth</p>
              <p className="text-2xl font-bold text-gray-900">+{analytics.studentGrowth}%</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <FiActivity className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-purple-600">
              across all schools
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900">{analytics.conversionRate}%</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
                              <FiBarChart2 className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-yellow-600">
              trial to paid
            </span>
          </div>
        </Card>
      </div>

      {/* Monthly Trends */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Trends</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Month
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Revenue
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tenants
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Students
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Growth
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {analytics.monthlyData.map((data, index) => {
                const prevRevenue = index > 0 ? analytics.monthlyData[index - 1].revenue : data.revenue;
                const growth = ((data.revenue - prevRevenue) / prevRevenue) * 100;
                
                return (
                  <tr key={data.month} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{data.month}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{formatCurrency(data.revenue)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{data.tenants}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{data.students.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        growth >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {growth >= 0 ? '+' : ''}{growth.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Top Performing Tenants */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Performing Tenants</h3>
        <div className="space-y-4">
          {analytics.topTenants.map((tenant, index) => (
            <div key={tenant.name} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">{index + 1}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{tenant.name}</p>
                  <p className="text-xs text-gray-500">{tenant.students} students</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{formatCurrency(tenant.revenue)}</p>
                <p className={`text-xs ${tenant.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {tenant.growth >= 0 ? '+' : ''}{tenant.growth}% growth
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Performance Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Distribution</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Subscription Revenue</span>
              <span className="text-sm font-bold text-gray-900">85%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Student Payments</span>
              <span className="text-sm font-bold text-gray-900">15%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-600 h-2 rounded-full" style={{ width: '15%' }}></div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Plan Distribution</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-700">Basic Plan</span>
              </div>
              <span className="text-sm font-bold text-gray-900">45%</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-700">Pro Plan</span>
              </div>
              <span className="text-sm font-bold text-gray-900">35%</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="text-sm font-medium text-gray-700">Custom/Enterprise</span>
              </div>
              <span className="text-sm font-bold text-gray-900">20%</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
} 