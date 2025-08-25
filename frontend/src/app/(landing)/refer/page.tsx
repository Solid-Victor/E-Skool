'use client';

import { FiGift, FiUsers, FiDollarSign, FiStar, FiCopy, FiShare2 } from 'react-icons/fi';

const rewards = [
  {
    title: "For You",
    description: "Earn rewards for each successful referral",
    benefits: [
      "Get 2 months free subscription",
      "Access to premium features",
      "Priority support access",
      "Exclusive webinar access"
    ],
    icon: FiGift
  },
  {
    title: "For Your Referral",
    description: "Your friends get special benefits too",
    benefits: [
      "20% off first year subscription",
      "Extended trial period",
      "Free onboarding session",
      "Setup assistance"
    ],
    icon: FiUsers
  }
];

const howItWorks = [
  {
    title: "Share Your Link",
    description: "Share your unique referral link with other schools",
    icon: FiShare2
  },
  {
    title: "They Sign Up",
    description: "When they subscribe using your link",
    icon: FiUsers
  },
  {
    title: "Earn Rewards",
    description: "Both you and your referral get rewarded",
    icon: FiDollarSign
  }
];

const testimonials = [
  {
    quote: "The referral program helped us connect with other schools and save on our subscription.",
    author: "Sarah Johnson",
    role: "Principal, Lincoln High School",
    rating: 5
  },
  {
    quote: "We've referred 3 schools so far and the rewards have been fantastic!",
    author: "Michael Chen",
    role: "Administrator, Westfield Academy",
    rating: 5
  },
  {
    quote: "The process was simple and the benefits were great for everyone involved.",
    author: "Emily Rodriguez",
    role: "Director, Sunshine Elementary",
    rating: 5
  }
];

export default function ReferPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Hero Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-blue-700 text-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Refer & Earn Rewards
            </h1>
            <p className="text-xl text-blue-100 mb-8">
              Share Everything School with other institutions and earn amazing rewards
              for both you and your referrals.
            </p>
            <div className="bg-white/10 rounded-xl p-6 backdrop-blur-sm">
              <p className="text-sm text-blue-100 mb-2">Your Referral Link</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value="https://everythingschool.com/refer/YOUR_CODE"
                  readOnly
                  className="flex-1 bg-white/10 rounded-lg px-4 py-2 text-white"
                />
                <button className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                  <FiCopy className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Rewards Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Double the Rewards
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {rewards.map((reward, index) => {
              const Icon = reward.icon;
              return (
                <div 
                  key={index}
                  className="bg-white rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {reward.title}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {reward.description}
                  </p>
                  <ul className="space-y-3">
                    {reward.benefits.map((benefit, benefitIndex) => (
                      <li 
                        key={benefitIndex}
                        className="flex items-center gap-2 text-gray-700"
                      >
                        <span className="w-2 h-2 bg-blue-600 rounded-full" />
                        {benefit}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {howItWorks.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">
                    {step.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">
            Success Stories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <FiStar key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <blockquote className="text-gray-600 mb-4">
                  "{testimonial.quote}"
                </blockquote>
                <div>
                  <p className="font-semibold text-gray-900">
                    {testimonial.author}
                  </p>
                  <p className="text-sm text-gray-500">
                    {testimonial.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Start Referring Today
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Join our referral program and start earning rewards while helping other schools discover Everything School.
            </p>
            <button className="inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-blue-600 bg-white rounded-lg hover:bg-blue-50 transition-colors duration-200">
              Get Your Referral Link
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}