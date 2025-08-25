'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { FiCheckCircle, FiMail } from 'react-icons/fi';

export default function RegistrationSuccess() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
          className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6"
        >
          <FiCheckCircle className="w-8 h-8 text-green-600" />
        </motion.div>

        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Registration Successful!
        </h1>

        <p className="text-gray-600 mb-6">
          Thank you for registering your school. Your application is now being reviewed by our team.
        </p>

        <div className="bg-blue-50 rounded-lg p-4 mb-6 flex items-start">
          <FiMail className="w-5 h-5 text-blue-600 mt-1 mr-3 flex-shrink-0" />
          <p className="text-sm text-blue-700 text-left">
            We&apos;ve sent a confirmation email with further instructions. Please check your inbox
            and follow the steps to complete your setup.
          </p>
        </div>

        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            Your school will be activated within 24-48 hours after our review process.
          </p>

          <Link
            href="/"
            className="inline-block w-full px-6 py-3 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            Return to Homepage
          </Link>
        </div>
      </motion.div>
    </div>
  );
} 