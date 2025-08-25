'use client';

import { FiDownload, FiPlay, FiBook, FiFileText, FiVideo, FiHelpCircle } from 'react-icons/fi';

const resources = {
  guides: [
    {
      title: "Getting Started Guide",
      description: "Learn the basics of Everything School",
      icon: FiBook,
      link: "#",
      type: "PDF Guide"
    },
    {
      title: "Administrator Manual",
      description: "Complete guide for school administrators",
      icon: FiFileText,
      link: "#",
      type: "Documentation"
    },
    {
      title: "Teacher's Handbook",
      description: "Best practices for teachers",
      icon: FiBook,
      link: "#",
      type: "PDF Guide"
    }
  ],
  videos: [
    {
      title: "Platform Overview",
      description: "Quick tour of key features",
      duration: "5 mins",
      thumbnail: "/images/admin-dashboard.svg"
    },
    {
      title: "Teacher Training",
      description: "Learn how to manage your classroom",
      duration: "15 mins",
      thumbnail: "/images/teacher-dashboard.svg"
    },
    {
      title: "Parent Portal Guide",
      description: "Guide for parents and guardians",
      duration: "10 mins",
      thumbnail: "/images/parent-dashboard.svg"
    }
  ],
  downloads: [
    {
      title: "Sample Report Templates",
      description: "Customizable report templates",
      size: "2.5 MB",
      format: "XLSX"
    },
    {
      title: "Parent Communication Kit",
      description: "Templates for parent communications",
      size: "1.8 MB",
      format: "DOC"
    },
    {
      title: "School Calendar Template",
      description: "Annual calendar planning template",
      size: "1.2 MB",
      format: "XLSX"
    }
  ]
};

export default function ResourcesPage() {
  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Hero Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Resources & Support
            </h1>
            <p className="text-xl text-gray-600">
              Everything you need to get the most out of Everything School.
              Access guides, tutorials, and templates.
            </p>
          </div>
        </div>
      </section>

      {/* Guides Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Helpful Guides
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {resources.guides.map((guide, index) => {
              const Icon = guide.icon;
              return (
                <a 
                  key={index}
                  href={guide.link}
                  className="block bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {guide.title}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {guide.description}
                  </p>
                  <span className="text-sm text-blue-600 font-medium">
                    {guide.type} →
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* Video Tutorials */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Video Tutorials
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {resources.videos.map((video, index) => (
              <div 
                key={index}
                className="bg-gray-100 rounded-xl overflow-hidden group"
              >
                <div className="relative aspect-video bg-gray-200">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <FiPlay className="w-12 h-12 text-white" />
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {video.title}
                  </h3>
                  <p className="text-gray-600 mb-2">
                    {video.description}
                  </p>
                  <span className="text-sm text-gray-500">
                    Duration: {video.duration}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Downloads Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">
            Downloadable Resources
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {resources.downloads.map((download, index) => (
              <div 
                key={index}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {download.title}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {download.description}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{download.format}</span>
                      <span>{download.size}</span>
                    </div>
                  </div>
                  <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <FiDownload className="w-6 h-6" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Help Section */}
      <section className="py-16 bg-blue-600">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiHelpCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-6">
              Need Additional Help?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Our support team is available 24/7 to assist you with any questions.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-blue-600 bg-white rounded-lg hover:bg-blue-50 transition-colors duration-200">
                Contact Support
              </button>
              <button className="inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-white border-2 border-white rounded-lg hover:bg-white/10 transition-colors duration-200">
                Browse FAQ
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
} 