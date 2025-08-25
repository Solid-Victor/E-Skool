'use client';

import { useRolePermissions } from '@/hooks/useRolePermissions';
import { Permission } from '@/lib/role-permissions';
import { RoleBasedAccess } from '@/components/auth/RoleBasedAccess';

export default function ExamplePage() {
  const { role, isAdmin } = useRolePermissions();
  
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Role-Based Access Control Example</h1>
      
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Your Role Information</h2>
        <p className="mb-2">Current Role: <span className="font-medium">{role || 'Not logged in'}</span></p>
        <p className="mb-2">Admin Status: <span className="font-medium">{isAdmin ? 'Yes' : 'No'}</span></p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Admin-only section */}
        <RoleBasedAccess requireAdmin={true} fallback={<AccessDeniedCard title="Admin Only Section" />}>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-purple-800 mb-4">Admin Only</h2>
            <p className="text-purple-700">This content is only visible to users with admin roles.</p>
          </div>
        </RoleBasedAccess>
        
        {/* Student management section */}
        <RoleBasedAccess 
          requiredPermission={Permission.VIEW_STUDENTS} 
          fallback={<AccessDeniedCard title="Student Management" />}
        >
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-blue-800 mb-4">Student Management</h2>
            <p className="text-blue-700">This content is only visible to users with permission to view students.</p>
          </div>
        </RoleBasedAccess>
        
        {/* Teacher management section */}
        <RoleBasedAccess 
          requiredPermission={Permission.VIEW_TEACHERS} 
          fallback={<AccessDeniedCard title="Teacher Management" />}
        >
          <div className="bg-green-50 border border-green-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-green-800 mb-4">Teacher Management</h2>
            <p className="text-green-700">This content is only visible to users with permission to view teachers.</p>
          </div>
        </RoleBasedAccess>
        
        {/* Financial management section */}
        <RoleBasedAccess 
          requiredPermission={Permission.VIEW_FINANCES} 
          fallback={<AccessDeniedCard title="Financial Management" />}
        >
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-yellow-800 mb-4">Financial Management</h2>
            <p className="text-yellow-700">This content is only visible to users with permission to view finances.</p>
          </div>
        </RoleBasedAccess>
      </div>
    </div>
  );
}

// Helper component for access denied messages
function AccessDeniedCard({ title }: { title: string }) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">{title}</h2>
      <p className="text-gray-700">You don't have permission to access this section.</p>
    </div>
  );
}