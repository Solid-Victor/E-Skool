'use client';

import { FiCheckCircle, FiClock, FiTrendingUp, FiUsers, FiShield, FiSmile } from 'react-icons/fi';

const benefitCategories = [
  {
    title: "Administrative Efficiency",
    description: "Streamline your school's administrative tasks and save valuable time",
    icon: FiClock,
    benefits: [
      "Automated attendance tracking",
      "Digital document management",
      "Streamlined admission process",
      "Integrated calendar system"
    ]
  },
  {
    title: "Academic Excellence",
    description: "Tools and features designed to enhance the learning experience",
    icon: FiTrendingUp,
    benefits: [
      "Real-time grade tracking",
      "Homework management system",
      "Progress reports generation",
      "Curriculum planning tools"
    ]
  },
  {
    title: "Communication Hub",
    description: "Foster better communication between all stakeholders",
    icon: FiUsers,
    benefits: [
      "Parent-teacher messaging",
      "Announcement broadcasts",
      "Event notifications",
      "Community engagement tools"
    ]
  },
  {
    title: "Data Security",
    description: "Keep your school's data safe and secure",
    icon: FiShield,
    benefits: [
      "End-to-end encryption",
      "Regular data backups",
      "Role-based access control",
      "Compliance with regulations"
    ]
  },
  {
    title: "Student Success",
    description: "Tools focused on improving student outcomes",
    icon: FiSmile,
    benefits: [
      "Performance analytics",
      "Behavior tracking",
      "Attendance monitoring",
      "Parent engagement tools"
    ]
  }
];

export default function BenefitsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white pt-20">
      {/* Hero Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Transform Your School Management
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Discover how Everything School can revolutionize your educational institution
              with our comprehensive suite of features and benefits.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {benefitCategories.map((category, index) => {
              const Icon = category.icon;
              return (
                <div 
                  key={index}
                  className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {category.title}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {category.description}
                  </p>
                  <ul className="space-y-3">
                    {category.benefits.map((benefit, benefitIndex) => (
                      <li 
                        key={benefitIndex}
                        className="flex items-start gap-2 text-gray-700"
                      >
                        <FiCheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Experience These Benefits?
            </h2>
            <p className="text-blue-100 mb-8">
              Join thousands of schools already transforming their management with our platform.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/create-school"
                className="inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-blue-600 bg-white rounded-full hover:bg-blue-50 transition-colors duration-200"
              >
                Get Started Free
              </a>
              <a
                href="#demo"
                className="inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-white border-2 border-white rounded-full hover:bg-white/10 transition-colors duration-200"
              >
                Request Demo
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 