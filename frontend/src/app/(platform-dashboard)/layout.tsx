'use client';

import { ReactNode } from 'react';
import { PlatformSidebar } from '@/components/platform/PlatformSidebar';
import { PlatformHeader } from '@/components/platform/PlatformHeader';
import PlatformProtectedRoute from '@/components/auth/PlatformProtectedRoute';

interface PlatformDashboardLayoutProps {
  children: ReactNode;
}

export default function PlatformDashboardLayout({ children }: PlatformDashboardLayoutProps) {
  return (
    <PlatformProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <PlatformHeader />
        <div className="flex">
          <PlatformSidebar />
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
      </div>
    </PlatformProtectedRoute>
  );
} 