'use client';

import { useState } from 'react';
import { FiCheck, FiX, FiStar, FiShield, FiZap, FiUsers, FiTrendingUp } from 'react-icons/fi';

const billingCycles = [
  { id: 'monthly', label: 'Monthly', discount: 0 },
  { id: 'termly', label: 'Termly', discount: 10 },
  { id: 'session', label: 'Per Session', discount: 25 },
];

const plans = [
  {
    name: "Basic",
    plan_type: "basic",
    description: "Perfect for small schools getting started with digital management",
    monthly_price: 50000,
    termly_price: 135000,
    session_price: 450000,
    student_limit: 200,
    features: [
      "Student Management",
      "Basic Attendance Tracking", 
      "Simple Grade Book",
      "Parent Communication",
      "Basic Reporting",
      "Email Support",
      "Mobile App Access",
      "Basic Analytics"
    ],
    popular: false,
    recommended: false
  },
  {
    name: "Pro",
    plan_type: "pro", 
    description: "Ideal for growing schools with advanced needs",
    monthly_price: 100000,
    termly_price: 270000,
    session_price: 900000,
    student_limit: 500,
    features: [
      "Everything in Basic",
      "Advanced Attendance System",
      "Complete Grade Management", 
      "Parent & Student Portal",
      "Comprehensive Reporting",
      "Priority Email Support",
      "Staff Training",
      "Custom Branding",
      "API Access",
      "Advanced Analytics",
      "Talent Pool Access",
      "Multi-campus Support"
    ],
    popular: true,
    recommended: true
  },
  {
    name: "Custom",
    plan_type: "custom",
    description: "For schools with specific requirements and custom features",
    monthly_price: 200000,
    termly_price: 540000,
    session_price: 1800000,
    student_limit: 1000,
    features: [
      "Everything in Pro",
      "Custom Features Development",
      "White-label Solution",
      "Advanced Analytics",
      "Dedicated Support",
      "24/7 Phone Support", 
      "On-site Training",
      "Custom Integrations",
      "SLA Guarantee",
      "Unlimited API Calls",
      "Custom Workflows",
      "Advanced Security Features"
    ],
    popular: false,
    recommended: false
  },
  {
    name: "Enterprise",
    plan_type: "enterprise",
    description: "For large institutions with enterprise-level requirements",
    monthly_price: 500000,
    termly_price: 1350000,
    session_price: 4500000,
    student_limit: 5000,
    features: [
      "Everything in Custom",
      "Unlimited Students",
      "Enterprise-grade Security",
      "Custom Development",
      "White-label Solution",
      "Advanced Analytics",
      "Dedicated Support Team",
      "24/7 Phone Support",
      "On-site Training",
      "Custom Integrations",
      "SLA Guarantee",
      "Unlimited API Calls",
      "Custom Workflows",
      "Advanced Security Features",
      "Multi-tenant Architecture",
      "Custom Reporting",
      "Advanced Compliance"
    ],
    popular: false,
    recommended: false
  }
];

export default function PricingPage() {
  const [selectedCycle, setSelectedCycle] = useState('monthly');

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  const getPriceForCycle = (plan: any, cycle: string) => {
    switch (cycle) {
      case 'monthly':
        return plan.monthly_price;
      case 'termly':
        return plan.termly_price;
      case 'session':
        return plan.session_price;
      default:
        return plan.monthly_price;
    }
  };

  const getCycleLabel = (cycle: string) => {
    switch (cycle) {
      case 'monthly':
        return 'per month';
      case 'termly':
        return 'per term';
      case 'session':
        return 'per session';
      default:
        return 'per month';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pt-20">
      {/* Hero Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Choose Your Plan
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Transform your school management with our comprehensive solutions. 
              No free plans - serious tools for serious institutions.
            </p>
            
            {/* Billing Cycle Toggle */}
            <div className="flex justify-center mb-12">
              <div className="bg-gray-100 rounded-lg p-1 flex">
                {billingCycles.map((cycle) => (
                  <button
                    key={cycle.id}
                    onClick={() => setSelectedCycle(cycle.id)}
                    className={`px-6 py-3 rounded-md font-medium transition-all duration-200 ${
                      selectedCycle === cycle.id
                        ? 'bg-white text-blue-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {cycle.label}
                    {cycle.discount > 0 && (
                      <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                        Save {cycle.discount}%
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {plans.map((plan, index) => (
              <div 
                key={index}
                className={`relative bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 ${
                  plan.popular ? 'ring-2 ring-blue-600 scale-105' : ''
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="bg-blue-600 text-white px-6 py-2 rounded-full text-sm font-semibold flex items-center gap-2">
                      <FiStar className="w-4 h-4" />
                      Most Popular
                    </span>
                  </div>
                )}
                
                {plan.recommended && (
                  <div className="absolute -top-4 right-4">
                    <span className="bg-green-600 text-white px-3 py-1 rounded-full text-xs font-medium">
                      Recommended
                    </span>
                  </div>
                )}

                <div className="p-8">
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {plan.name}
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      {plan.description}
                    </p>
                    
                    <div className="mb-6">
                      <div className="flex items-baseline">
                        <span className="text-4xl font-bold text-gray-900">
                          {formatPrice(getPriceForCycle(plan, selectedCycle))}
                        </span>
                        <span className="text-gray-600 ml-2">
                          {getCycleLabel(selectedCycle)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        Up to {plan.student_limit.toLocaleString()} students
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, featureIndex) => (
                      <li 
                        key={featureIndex}
                        className="flex items-start gap-3 text-gray-700"
                      >
                        <FiCheck className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    className={`w-full py-4 px-6 rounded-lg font-semibold transition-all duration-200 ${
                      plan.popular
                        ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                        : 'bg-gray-100 text-gray-900 hover:bg-gray-200 border border-gray-200'
                    }`}
                  >
                    {plan.plan_type === 'enterprise' ? 'Contact Sales' : 'Get Started'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Enterprise-Grade Features
            </h2>
            <p className="text-gray-600">
              All plans include our core enterprise features with no hidden costs
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <FiShield className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Enterprise Security
              </h3>
              <p className="text-gray-600">
                Bank-level encryption, regular security audits, and compliance with international standards
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <FiZap className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                High Performance
              </h3>
              <p className="text-gray-600">
                99.9% uptime guarantee with global CDN and optimized infrastructure
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <FiUsers className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Dedicated Support
              </h3>
              <p className="text-gray-600">
                Expert support team available 24/7 with personalized training and onboarding
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Transform Your School?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join thousands of schools already using our platform to streamline their operations
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-blue-600 bg-white rounded-lg hover:bg-gray-50 transition-colors duration-200">
                Start Free Trial
              </button>
              <button className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white border-2 border-white rounded-lg hover:bg-white hover:text-blue-600 transition-colors duration-200">
                Schedule Demo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
              Frequently Asked Questions
            </h2>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Is there a free plan available?
                </h3>
                <p className="text-gray-600">
                  No, we don't offer free plans. Our platform is designed for serious educational institutions that need enterprise-grade tools. We believe in providing value through comprehensive features rather than limited free tiers.
                </p>
              </div>
              
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Can I change my billing cycle?
                </h3>
                <p className="text-gray-600">
                  Yes, you can upgrade or downgrade your plan and change billing cycles at any time. Changes will be prorated based on your current subscription period.
                </p>
              </div>
              
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  What payment methods do you accept?
                </h3>
                <p className="text-gray-600">
                  We accept all major credit cards, bank transfers, and local payment methods including Paystack, Flutterwave, and Stripe. All payments are processed securely.
                </p>
              </div>
              
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">
                  Do you offer custom pricing for large institutions?
                </h3>
                <p className="text-gray-600">
                  Yes, we offer custom pricing and features for large institutions with specific requirements. Contact our sales team for a personalized quote.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 