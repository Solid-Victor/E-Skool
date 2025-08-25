'use client';

import { useState, useEffect } from 'react';
import { FiDollarSign, FiTrendingUp, FiBarChart2, FiCalendar, FiTarget } from 'react-icons/fi';
import { Card } from '@/components/ui/card';

interface RevenueData {
  totalRevenue: number;
  monthlyRevenue: number;
  projectedRevenue: number;
  revenueGrowth: number;
  averageRevenuePerTenant: number;
  revenueByPlan: {
    plan: string;
    revenue: number;
    percentage: number;
  }[];
  monthlyBreakdown: {
    month: string;
    revenue: number;
    growth: number;
  }[];
  topRevenueSources: {
    tenant: string;
    revenue: number;
    plan: string;
    growth: number;
  }[];
}

export default function RevenuePage() {
  const [revenue, setRevenue] = useState<RevenueData>({
    totalRevenue: 0,
    monthlyRevenue: 0,
    projectedRevenue: 0,
    revenueGrowth: 0,
    averageRevenuePerTenant: 0,
    revenueByPlan: [],
    monthlyBreakdown: [],
    topRevenueSources: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch revenue data
    const fetchRevenue = async () => {
      try {
        // TODO: Replace with actual API call
        const mockRevenue = {
          totalRevenue: 45000000,
          monthlyRevenue: 8500000,
          projectedRevenue: 52000000,
          revenueGrowth: 23.5,
          averageRevenuePerTenant: 288461,
          revenueByPlan: [
            { plan: 'Basic', revenue: 20250000, percentage: 45 },
            { plan: 'Pro', revenue: 15750000, percentage: 35 },
            { plan: 'Custom', revenue: 6750000, percentage: 15 },
            { plan: 'Enterprise', revenue: 2250000, percentage: 5 },
          ],
          monthlyBreakdown: [
            { month: 'Jan', revenue: 7200000, growth: 15.2 },
            { month: 'Feb', revenue: 7800000, growth: 8.3 },
            { month: 'Mar', revenue: 8200000, growth: 5.1 },
            { month: 'Apr', revenue: 7900000, growth: -3.7 },
            { month: 'May', revenue: 8600000, growth: 8.9 },
            { month: 'Jun', revenue: 8500000, growth: -1.2 },
          ],
          topRevenueSources: [
            { tenant: 'St. Mary\'s School', revenue: 270000, plan: 'Pro', growth: 12.5 },
            { tenant: 'Royal College', revenue: 450000, plan: 'Custom', growth: 15.7 },
            { tenant: 'Premier School', revenue: 320000, plan: 'Pro', growth: 18.9 },
            { tenant: 'Grace Academy', revenue: 135000, plan: 'Basic', growth: 8.3 },
            { tenant: 'Excellence Academy', revenue: 135000, plan: 'Basic', growth: 5.2 },
          ],
        };
        setRevenue(mockRevenue);
      } catch (error) {
        console.error('Error fetching revenue:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRevenue();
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
          <h1 className="text-3xl font-bold text-gray-900">Revenue Analytics</h1>
          <p className="text-gray-600">Comprehensive revenue insights and projections</p>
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

      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(revenue.totalRevenue)}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <FiDollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-green-600">
              +{revenue.revenueGrowth}% growth
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(revenue.monthlyRevenue)}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <FiTrendingUp className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-blue-600">
              Current month
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Projected Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(revenue.projectedRevenue)}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <FiTarget className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-purple-600">
              Next quarter
            </span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Revenue/Tenant</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(revenue.averageRevenuePerTenant)}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full">
                              <FiBarChart2 className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-yellow-600">
              Per tenant
            </span>
          </div>
        </Card>
      </div>

      {/* Revenue by Plan */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Revenue by Subscription Plan</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {revenue.revenueByPlan.map((plan) => (
            <div key={plan.plan} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{plan.plan} Plan</span>
                <span className="text-sm font-bold text-gray-900">{plan.percentage}%</span>
              </div>
              <div className="text-lg font-bold text-gray-900">{formatCurrency(plan.revenue)}</div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: `${plan.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Monthly Revenue Breakdown */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Revenue Breakdown</h3>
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
                  Growth
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Trend
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {revenue.monthlyBreakdown.map((month) => (
                <tr key={month.month} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{month.month}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{formatCurrency(month.revenue)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      month.growth >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {month.growth >= 0 ? '+' : ''}{month.growth}%
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {month.growth >= 0 ? (
                        <FiTrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <FiTrendingUp className="h-4 w-4 text-red-600 transform rotate-180" />
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Top Revenue Sources */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Revenue Sources</h3>
        <div className="space-y-4">
          {revenue.topRevenueSources.map((source, index) => (
            <div key={source.tenant} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold text-sm">{index + 1}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{source.tenant}</p>
                  <p className="text-xs text-gray-500">{source.plan} Plan</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{formatCurrency(source.revenue)}</p>
                <p className={`text-xs ${source.growth >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {source.growth >= 0 ? '+' : ''}{source.growth}% growth
                </p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Revenue Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Growth Forecast</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Q1 2024</span>
              <span className="text-sm font-bold text-gray-900">{formatCurrency(24000000)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Q2 2024</span>
              <span className="text-sm font-bold text-gray-900">{formatCurrency(28000000)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-600 h-2 rounded-full" style={{ width: '95%' }}></div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Q3 2024</span>
              <span className="text-sm font-bold text-gray-900">{formatCurrency(32000000)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full" style={{ width: '75%' }}></div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Efficiency Metrics</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Customer Lifetime Value</span>
              <span className="text-sm font-bold text-gray-900">{formatCurrency(850000)}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Monthly Recurring Revenue</span>
              <span className="text-sm font-bold text-gray-900">{formatCurrency(8500000)}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Revenue per Student</span>
              <span className="text-sm font-bold text-gray-900">{formatCurrency(1000)}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Churn Rate</span>
              <span className="text-sm font-bold text-gray-900">2.3%</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
} 