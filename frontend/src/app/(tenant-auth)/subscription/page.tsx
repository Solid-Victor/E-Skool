'use client'
import { useState } from 'react';
import { Check, Star, Zap, Shield, Users, Headphones } from 'lucide-react';

export default function SubscriptionPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('pro');

  const plans = [
    {
      id: 'starter',
      name: 'Starter',
      description: 'Perfect for individuals getting started',
      monthlyPrice: 9,
      annualPrice: 7,
      features: [
        '5 Projects',
        '10GB Storage',
        'Basic Support',
        'Mobile App Access',
        'Basic Analytics'
      ],
      popular: false,
      icon: Zap
    },
    // {
    //   id: 'pro',
    //   name: 'Professional',
    //   description: 'Ideal for growing businesses',
    //   monthlyPrice: 29,
    //   annualPrice: 24,
    //   features: [
    //     'Unlimited Projects',
    //     '100GB Storage',
    //     'Priority Support',
    //     'Advanced Analytics',
    //     'Team Collaboration',
    //     'API Access',
    //     'Custom Integrations'
    //   ],
    //   popular: true,
    //   icon: Star
    // },
    // {
    //   id: 'enterprise',
    //   name: 'Enterprise',
    //   description: 'For large organizations',
    //   monthlyPrice: 99,
    //   annualPrice: 79,
    //   features: [
    //     'Everything in Pro',
    //     '1TB Storage',
    //     '24/7 Phone Support',
    //     'Custom Branding',
    //     'Advanced Security',
    //     'SLA Guarantee',
    //     'Dedicated Manager',
    //     'Custom Training'
    //   ],
    //   popular: false,
    //   icon: Shield
    // }
  ];

  const additionalFeatures = [
    {
      icon: Users,
      title: 'Team Collaboration',
      description: 'Work seamlessly with your team members in real-time'
    },
    {
      icon: Shield,
      title: 'Enterprise Security',
      description: 'Bank-level security with end-to-end encryption'
    },
    {
      icon: Headphones,
      title: '24/7 Support',
      description: 'Get help whenever you need it from our expert team'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Choose Your Perfect Plan
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Scale your business with our flexible pricing options. 
              Start free and upgrade as you grow.
            </p>
          </div>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center mt-8">
            <span className={`mr-3 ${!isAnnual ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
              Monthly
            </span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isAnnual ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isAnnual ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className={`ml-3 ${isAnnual ? 'text-blue-600 font-semibold' : 'text-gray-500'}`}>
              Annual
            </span>
            {isAnnual && (
              <span className="ml-2 px-2 py-1 text-xs font-semibold text-blue-600 bg-blue-100 rounded-full">
                Save 20%
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" >
        <div className="flex items-center justify-center">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const price = isAnnual ? plan.annualPrice : plan.monthlyPrice;
            
            return (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-8 transition-all duration-300 hover:shadow-xl ${
                  plan.popular
                    ? 'bg-blue-600 text-white shadow-lg scale-105'
                    : 'bg-white text-gray-900 shadow-md hover:shadow-lg'
                } ${selectedPlan === plan.id ? 'ring-2 ring-blue-500' : ''}`}
              >
               
                <div className="text-center mb-8">
                  <Icon className={`w-12 h-12 mx-auto mb-4 ${plan.popular ? 'text-white' : 'text-blue-600'}`} />
                  <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                  <p className={`${plan.popular ? 'text-blue-100' : 'text-gray-600'} mb-4`}>
                    {plan.description}
                  </p>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold">${price}</span>
                    <span className={`ml-1 ${plan.popular ? 'text-blue-100' : 'text-gray-500'}`}>
                      /month
                    </span>
                  </div>
                  {isAnnual && (
                    <p className={`text-sm mt-1 ${plan.popular ? 'text-blue-100' : 'text-gray-500'}`}>
                      Billed annually
                    </p>
                  )}
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center">
                      <Check className={`w-5 h-5 mr-3 ${plan.popular ? 'text-white' : 'text-blue-600'}`} />
                      <span className={plan.popular ? 'text-white' : 'text-gray-700'}>
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 ${
                    plan.popular
                      ? 'bg-white text-blue-600 hover:bg-gray-100'
                      : selectedPlan === plan.id
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {selectedPlan === plan.id ? 'Selected' : 'Get Started'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Additional Features Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything Needed for a Thriving School
            </h2>
            <p className="text-xl text-gray-600">
              Powerful features to Manage your school
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {additionalFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center p-6 rounded-lg hover:shadow-md transition-shadow">
                  <Icon className="w-12 h-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}