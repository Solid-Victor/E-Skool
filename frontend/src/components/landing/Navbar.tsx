'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { FiMenu, FiX, FiPlus, FiHome, FiBook, FiDollarSign, FiArchive, FiShare2, FiBookOpen } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  {
    href: '/benefits',
    label: 'Benefits',
    icon: FiHome
  },
  {
    href: '/features',
    label: 'Features',
    icon: FiBook
  },
  {
    href: '/pricing',
    label: 'Pricing',
    icon: FiDollarSign
  },
  {
    href: '/resources',
    label: 'Resources',
    icon: FiArchive
  },
  {
    href: '/refer',
    label: 'Refer',
    icon: FiShare2
  }
];

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <nav
        className={` bg-white fixed top-0 left-0 right-0 z-40 border-b-gray-400 transition-all duration-300 `
          // ${      isScrolled ? 'bg-white shadow-sm' : 'bg-transparent }
    }
    >
      <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <div className="flex items-center">
              <div className="w-7 h-7 mr-2">
                <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect width="36" height="36" rx="8" fill="#3575D3"/>
                  <path d="M10 10H26M10 18H26M10 26H26" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
              </div>
              <span className="text-xl font-bold text-[#3575D3] tracking-tight">
                Everything School
              </span>
            </div>
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-gray-600 hover:text-[#3575D3] transition-colors z-50"
              aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <FiX className="w-6 h-6" />
            ) : (
              <FiMenu className="w-6 h-6" />
            )}
          </button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center flex-1 justify-between ml-8">
            {/* Nav Links */}
            <div className="flex items-center space-x-6">
              {navLinks.map((link) => (
                <Link 
                  key={link.href}
                  href={link.href} 
                  className="text-gray-700 hover:text-[#3575D3] transition-colors text-sm font-medium"
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Right Side Items */}
            <div className="flex items-center space-x-6">
              <Link 
                href="/login"
                className="text-gray-700 hover:text-[#3575D3] transition-colors text-sm font-medium"
              >
                Login
              </Link>
              <Link
                href="/create-school"
                  className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg text-sm font-medium inline-flex items-center gap-2 group"
              >
                  <FiBookOpen className="w-4 h-4" />
                Create School
              </Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Side Navigation */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
            />

            {/* Side Navigation */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 left-0 bottom-0 w-[280px] bg-gradient-to-br from-blue-50 to-indigo-50 shadow-2xl z-50 lg:hidden"
            >
              <div className="flex flex-col h-full">
                {/* Logo Section */}
                <div className="p-6 border-b border-blue-100">
                  <Link href="/" className="flex items-center" onClick={() => setIsMobileMenuOpen(false)}>
                    <div className="w-7 h-7 mr-2">
                      <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="36" height="36" rx="8" fill="#3575D3"/>
                        <path d="M10 10H26M10 18H26M10 26H26" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
                      </svg>
                    </div>
                    <span className="text-xl font-bold text-[#3575D3] tracking-tight">
                      Everything School
                    </span>
                  </Link>
        </div>

                <div className="flex-1 overflow-y-auto py-6 px-4">
                  {/* Navigation Links */}
                  <nav className="space-y-2">
            {navLinks.map((link) => (
              <Link 
                key={link.href}
                href={link.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-100/50 rounded-lg transition-all duration-200"
              >
                        <link.icon className="w-5 h-5 text-blue-600" />
                        <span className="font-medium">{link.label}</span>
              </Link>
            ))}
                  </nav>
            
                  {/* Action Buttons */}
                  <div className="mt-8 space-y-3 px-4">
              <Link
                href="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full text-center px-4 py-3 text-gray-700 hover:bg-blue-100/50 rounded-lg transition-all duration-200 font-medium"
              >
                Login
              </Link>
              <Link
                href="/create-school"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-md hover:shadow-lg font-medium"
              >
                      <FiBookOpen className="w-4 h-4" />
                Create School
              </Link>
            </div>
          </div>

                {/* Close Button */}
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="absolute top-5 right-4 p-2 text-gray-600 hover:text-blue-600 transition-colors"
                  aria-label="Close menu"
                >
                  <FiX className="w-6 h-6" />
                </button>
        </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}; 