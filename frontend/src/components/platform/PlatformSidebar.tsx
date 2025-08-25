'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  FiHome, 
  FiUsers, 
  FiDollarSign, 
  FiTrendingUp, 
  FiSettings, 
  FiShield,
  FiActivity,
  FiCreditCard,
  FiBarChart2,
  FiFileText
} from 'react-icons/fi';

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: FiHome,
  },
  {
    name: 'Tenants',
    href: '/tenants',
    icon: FiUsers,
  },
  {
    name: 'Payments',
    href: '/payments',
    icon: FiDollarSign,
  },
  {
    name: 'Analytics',
    href: '/analytics',
    icon: FiTrendingUp,
  },
  {
    name: 'Revenue',
    href: '/revenue',
    icon: FiBarChart2,
  },
  {
    name: 'Activity',
    href: '/activity',
    icon: FiActivity,
  },
  {
    name: 'Reports',
    href: '/reports',
    icon: FiFileText,
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: FiSettings,
    children: [
      {
        name: 'Payment Settings',
        href: '/settings/payment',
        icon: FiCreditCard,
      },
      {
        name: 'Platform Settings',
        href: '/settings/platform',
        icon: FiShield,
      },
    ],
  },
];

export function PlatformSidebar() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const pathname = usePathname();

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(href + '/');
  };

  const toggleExpanded = (name: string) => {
    setExpanded(expanded === name ? null : name);
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="p-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">P</span>
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Platform</h1>
            <p className="text-xs text-gray-500">Admin Dashboard</p>
          </div>
        </div>
      </div>

      <nav className="px-3 pb-4">
        <ul className="space-y-1">
          {navigation.map((item) => (
            <li key={item.name}>
              {item.children ? (
                <div>
                  <button
                    onClick={() => toggleExpanded(item.name)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      isActive(item.href)
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <item.icon className="mr-3 h-5 w-5" />
                      {item.name}
                    </div>
                    <svg
                      className={`h-4 w-4 transition-transform ${
                        expanded === item.name ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </button>
                  {expanded === item.name && (
                    <ul className="mt-1 ml-8 space-y-1">
                      {item.children.map((child) => (
                        <li key={child.name}>
                          <Link
                            href={child.href}
                            className={`flex items-center px-3 py-2 text-sm rounded-lg transition-colors ${
                              isActive(child.href)
                                ? 'bg-blue-50 text-blue-700'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            <child.icon className="mr-3 h-4 w-4" />
                            {child.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <Link
                  href={item.href}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    isActive(item.href)
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </nav>

      {/* Platform Status */}
      <div className="px-3 mt-8">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
            <div>
              <p className="text-sm font-medium text-green-800">Platform Status</p>
              <p className="text-xs text-green-600">All systems operational</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 