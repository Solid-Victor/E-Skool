'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRolePermissions } from '@/hooks/useRolePermissions';
import { Permission } from '@/lib/role-permissions';

export default function DashboardPage() {
  const router = useRouter();
  const { role, loading, checkPermission, isAdmin } = useRolePermissions();
  const [userData, setUserData] = useState<any>(null);
  
  useEffect(() => {
    // Get user data from localStorage
    const userDataString = localStorage.getItem('userData');
    if (userDataString) {
      setUserData(JSON.parse(userDataString));
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-t-4 border-blue-500 border-solid rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">
                Welcome, {userData?.first_name || 'Admin'}
              </span>
              <button
                onClick={() => {
                  localStorage.removeItem('accessToken');
                  localStorage.removeItem('refreshToken');
                  localStorage.removeItem('userData');
                  router.push('/login');
                }}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white shadow rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">School Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Stats cards */}
            <div className="bg-blue-50 p-4 rounded-lg shadow-sm">
              <p className="text-blue-600 font-medium">Total Students</p>
              <p className="text-2xl font-bold">1,234</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg shadow-sm">
              <p className="text-green-600 font-medium">Total Teachers</p>
              <p className="text-2xl font-bold">56</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg shadow-sm">
              <p className="text-purple-600 font-medium">Total Classes</p>
              <p className="text-2xl font-bold">32</p>
            </div>
            <div className="bg-amber-50 p-4 rounded-lg shadow-sm">
              <p className="text-amber-600 font-medium">Attendance Rate</p>
              <p className="text-2xl font-bold">95%</p>
            </div>
          </div>
        </div>

        {/* Admin-only section */}
        {isAdmin && (
          <div className="bg-white shadow rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Admin Controls</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <button 
                onClick={() => router.push('/admin/users')}
                className="p-4 bg-gray-50 rounded-lg shadow-sm hover:bg-gray-100 transition-colors"
              >
                <h3 className="font-medium">User Management</h3>
                <p className="text-sm text-gray-600">Manage all users in the system</p>
              </button>
              <button 
                onClick={() => router.push('/admin/schools')}
                className="p-4 bg-gray-50 rounded-lg shadow-sm hover:bg-gray-100 transition-colors"
              >
                <h3 className="font-medium">School Settings</h3>
                <p className="text-sm text-gray-600">Configure school details and settings</p>
              </button>
              <button 
                onClick={() => router.push('/admin/settings')}
                className="p-4 bg-gray-50 rounded-lg shadow-sm hover:bg-gray-100 transition-colors"
              >
                <h3 className="font-medium">System Settings</h3>
                <p className="text-sm text-gray-600">Configure system-wide settings</p>
              </button>
            </div>
          </div>
        )}

        {/* Quick actions */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {checkPermission(Permission.VIEW_STUDENTS) && (
              <button className="p-4 bg-blue-50 rounded-lg shadow-sm hover:bg-blue-100 transition-colors">
                <h3 className="font-medium text-blue-700">View Students</h3>
                <p className="text-sm text-blue-600">Browse student records</p>
              </button>
            )}
            {checkPermission(Permission.VIEW_TEACHERS) && (
              <button className="p-4 bg-green-50 rounded-lg shadow-sm hover:bg-green-100 transition-colors">
                <h3 className="font-medium text-green-700">View Teachers</h3>
                <p className="text-sm text-green-600">Browse teacher records</p>
              </button>
            )}
            {checkPermission(Permission.VIEW_CLASSES) && (
              <button className="p-4 bg-purple-50 rounded-lg shadow-sm hover:bg-purple-100 transition-colors">
                <h3 className="font-medium text-purple-700">View Classes</h3>
                <p className="text-sm text-purple-600">Browse class records</p>
              </button>
            )}
            {checkPermission(Permission.VIEW_SCHEDULE) && (
              <button className="p-4 bg-amber-50 rounded-lg shadow-sm hover:bg-amber-100 transition-colors">
                <h3 className="font-medium text-amber-700">View Schedule</h3>
                <p className="text-sm text-amber-600">Browse school schedule</p>
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
} 