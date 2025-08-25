'use client';

import Image from 'next/image';
import { FiBook, FiUsers, FiCalendar, FiMessageCircle, FiPieChart, FiSettings } from 'react-icons/fi';

const features = [
  {
    title: "Academic Management",
    description: "Comprehensive tools for managing courses, assignments, and grades",
    icon: FiBook,
    image: "/images/admin-dashboard.svg",
    highlights: [
      "Course curriculum planning",
      "Assignment management",
      "Grade tracking and reporting",
      "Academic performance analytics"
    ]
  },
  {
    title: "Student Information System",
    description: "Complete student data management and tracking",
    icon: FiUsers,
    image: "/images/teacher-dashboard.svg",
    highlights: [
      "Student profiles and records",
      "Attendance tracking",
      "Behavior monitoring",
      "Health records management"
    ]
  },
  {
    title: "Schedule Management",
    description: "Efficient scheduling and calendar management",
    icon: FiCalendar,
    image: "/images/parent-dashboard.svg",
    highlights: [
      "Class scheduling",
      "Event planning",
      "Resource allocation",
      "Calendar integration"
    ]
  },
  {
    title: "Communication Platform",
    description: "Seamless communication between all stakeholders",
    icon: FiMessageCircle,
    image: "/images/admin-dashboard.svg",
    highlights: [
      "Parent-teacher messaging",
      "Mass notifications",
      "Document sharing",
      "Community forums"
    ]
  },
  {
    title: "Analytics & Reporting",
    description: "Data-driven insights for better decision making",
    icon: FiPieChart,
    image: "/images/teacher-dashboard.svg",
    highlights: [
      "Performance analytics",
      "Attendance reports",
      "Financial tracking",
      "Custom report generation"
    ]
  },
  {
    title: "System Administration",
    description: "Powerful tools for system management",
    icon: FiSettings,
    image: "/images/parent-dashboard.svg",
    highlights: [
      "User management",
      "Role-based access",
      "System configuration",
      "Data backup & security"
    ]
  }
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Hero Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Powerful Features for Modern Schools
            </h1>
            <p className="text-xl text-gray-600">
              Everything you need to run your educational institution efficiently and effectively.
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 gap-16">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className={`flex flex-col ${
                    index % 2 === 0 ? 'lg:flex-row' : 'lg:flex-row-reverse'
                  } gap-8 items-center`}
                >
                  <div className="w-full lg:w-1/2">
                    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                      <Image
                        src={feature.image}
                        alt={feature.title}
                        width={800}
                        height={600}
                        className="w-full h-auto"
                      />
                    </div>
                  </div>
                  <div className="w-full lg:w-1/2">
                    <div className="max-w-xl">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                        <Icon className="w-6 h-6 text-blue-600" />
                      </div>
                      <h2 className="text-3xl font-bold text-gray-900 mb-4">
                        {feature.title}
                      </h2>
                      <p className="text-xl text-gray-600 mb-8">
                        {feature.description}
                      </p>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {feature.highlights.map((highlight, highlightIndex) => (
                          <li 
                            key={highlightIndex}
                            className="flex items-center gap-2 text-gray-700"
                          >
                            <span className="w-2 h-2 bg-blue-600 rounded-full" />
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Experience These Features?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Start transforming your school management today.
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
                Schedule Demo
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 