'use client';

import { useState } from 'react';
import { useAuthSignin } from '@/hooks/authentication';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { FiLock, FiMail, FiEye, FiEyeOff, FiAlertCircle } from 'react-icons/fi';

export default function LoginPage() {
  const { onAuthenticatedUser, isPending, register, errors, authError } = useAuthSignin();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left side - Image */}
      <div className="hidden md:block md:w-1/2 bg-gradient-to-br from-blue-600 to-blue-800">
        <div className="h-full w-full relative">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/80 to-blue-700/80 z-10"></div>
          <div className="absolute inset-0 flex flex-col justify-center items-center text-white z-20 p-12">
            <div className="mb-8">
              <Image 
                src="/images/logo-white.png" 
                alt="Everything School Logo" 
                width={120} 
                height={120}
                className="mx-auto w-full"
              />
            </div>
            <h2 className="text-4xl font-bold mb-6 text-center">Everything School</h2>
            <p className="text-xl max-w-md text-center mb-8">
              Manage your school efficiently with our comprehensive school management system.
            </p>
            <div className="flex flex-col gap-4 max-w-md">
              {[
                "Complete administrative control",
                "Student performance tracking",
                "Seamless communication tools",
                "Financial management"
              ].map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
          <Image
            src="/images/school-admin.jpg"
            alt="School Administration"
            fill
            className="object-cover"
            priority
          />
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full md:w-1/2 flex flex-col justify-center items-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 text-gray-800">Welcome Back</h1>
            <p className="text-gray-600">Sign in to your admin account</p>
          </div>

          {authError && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center">
              <FiAlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
              <p>{authError === 'Invalid credentials' 
                ? 'The email or password you entered is incorrect. Please try again.' 
                : authError === 'User not found'
                ? 'We couldn\'t find an account with that email. Please check your email or register a new school.'
                : authError === 'Please access via your school subdomain.'
                ? 'Please use your school\'s specific login URL to access your account.'
                : authError}
              </p>
            </div>
          )}

          <form onSubmit={(e) => {
            e.preventDefault(); // Prevent default form submission
            console.log('Form submitted');
            onAuthenticatedUser(e);
          }} className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiMail className={`h-5 w-5 ${errors.email ? 'text-red-500' : 'text-gray-400'}`} />
                </div>
                <input
                  {...register('email')}
                  id="email"
                  type="email"
                  placeholder="admin@school.com"
                  className={`pl-10 w-full px-4 py-3 border ${errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} rounded-lg focus:outline-none focus:ring-2`}
                />
              </div>
              {errors.email && (
                <div className="flex items-center mt-1 text-red-500 text-sm">
                  <FiAlertCircle className="h-4 w-4 mr-1" />
                  <p>{errors.email.message === 'Required'
                    ? 'Please enter your email address'
                    : errors.email.message === 'Invalid email'
                    ? 'Please enter a valid email address'
                    : errors.email.message}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiLock className={`h-5 w-5 ${errors.password ? 'text-red-500' : 'text-gray-400'}`} />
                </div>
                <input
                  {...register('password')}
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className={`pl-10 w-full px-4 py-3 border ${errors.password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'} rounded-lg focus:outline-none focus:ring-2`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? 
                    <FiEyeOff className="h-5 w-5 text-gray-400" /> : 
                    <FiEye className="h-5 w-5 text-gray-400" />
                  }
                </button>
              </div>
              {errors.password && (
                <div className="flex items-center mt-1 text-red-500 text-sm">
                  <FiAlertCircle className="h-4 w-4 mr-1" />
                  <p>{errors.password.message === 'Required'
                    ? 'Please enter your password'
                    : errors.password.message === 'String must contain at least 8 character(s)'
                    ? 'Password must be at least 8 characters long'
                    : errors.password.message}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>
              <div className="text-sm">
                <Link href="/forgot-password" className="font-medium text-blue-600 hover:text-blue-500">
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              {isPending ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">
              Don't have a school account?{' '}
              <Link href="/create-school" className="font-medium text-blue-600 hover:text-blue-500">
                Register your school
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 