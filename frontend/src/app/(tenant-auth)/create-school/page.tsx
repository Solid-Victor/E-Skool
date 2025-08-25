'use client';

import { SchoolRegistrationForm } from '@/components/forms/sign-up/SchoolRegistrationForm';
import { motion } from 'framer-motion';

export default function CreateSchool() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Register Your School
            </h1>
            <p className="text-lg text-gray-600">
              Join our platform and transform your school&apos;s management with our comprehensive solution.
            </p>
          </div>

          <SchoolRegistrationForm />
        </motion.div>
      </div>
    </div>
  );
}