'use client';

import { ReactNode } from 'react';
import { Footer } from '../landing/Footer';
import { Navbar } from '../landing/Navbar';

interface LandingLayoutClientProps {
  children: ReactNode;
}

export function LandingLayoutClient({ children }: LandingLayoutClientProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header/Navigation */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}