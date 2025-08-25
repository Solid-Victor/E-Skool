'use client';

import Image from 'next/image';
import Link from 'next/link';
import { shared } from '@/styles/shared';

export const CTA = () => {
  const partners = [
    '/images/partner1.png',
    '/images/partner2.png',
    '/images/partner3.png',
    '/images/partner4.png',
    '/images/partner5.png'
  ];

  const footerLinks = {
    product: [
      { label: 'Features', href: '#' },
      { label: 'Solutions', href: '#' },
      { label: 'Pricing', href: '#' },
      { label: 'Updates', href: '#' }
    ],
    company: [
      { label: 'About', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Contact', href: '#' },
      { label: 'Partners', href: '#' }
    ],
    resources: [
      { label: 'Documentation', href: '#' },
      { label: 'Help Center', href: '#' },
      { label: 'Community', href: '#' },
      { label: 'Blog', href: '#' }
    ],
    legal: [
      { label: 'Privacy', href: '#' },
      { label: 'Terms', href: '#' },
      { label: 'Security', href: '#' },
      { label: 'Compliance', href: '#' }
    ]
  };

  return (
    <footer>
      {/* Main CTA */}
      <div className={shared.gradient.primary}>
        <div className={`${shared.container} py-24`}>
          <div className="max-w-4xl mx-auto text-center text-white">
            <span className={`${shared.badge.white} mb-6`}>
              Get Started Today
            </span>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Transform Your<br />School Management?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Join over 750 schools already using Everything School to streamline their operations and enhance education delivery.
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
              <Link href="#" className="btn-primary bg-white text-primary-600 hover:bg-white/90">
                Start Free Trial
              </Link>
              <Link href="#" className="btn-primary bg-transparent border-2 border-white hover:bg-white/10">
                Schedule Demo
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Partners */}
      <div className={`${shared.section.default} border-b border-gray-100`}>
        <div className={shared.container}>
          <div className="text-center">
            <p className={`${shared.text.caption} mb-8`}>
              Trusted by leading educational institutions
            </p>
            <div className="flex flex-wrap justify-center items-center gap-12">
              {partners.map((partner, index) => (
                <Image
                  key={index}
                  src={partner}
                  alt={`Partner ${index + 1}`}
                  width={120}
                  height={40}
                  className="grayscale hover:grayscale-0 image-hover"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Links */}
      <div className={`${shared.section.default} pt-16`}>
        <div className={shared.container}>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
            {/* Logo and Description */}
            <div className="col-span-2">
              <Link href="/" className="flex items-center space-x-2 mb-6">
                <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center">
                  <span className="text-xl font-bold text-white">E</span>
              </div>
                <span className="text-xl font-bold gradient-text">
                  Everything School
                </span>
              </Link>
              <p className={shared.text.body}>
                Transforming education management with innovative solutions for schools, teachers, and parents.
              </p>
            </div>

            {/* Footer Links */}
            {Object.entries(footerLinks).map(([title, links]) => (
              <div key={title}>
                <h4 className="font-semibold text-gray-900 mb-4 capitalize">
                  {title}
                </h4>
                <ul className="space-y-3">
                  {links.map((link) => (
                    <li key={link.label}>
                      <Link 
                        href={link.href}
                        className="text-gray-600 hover:text-primary-600 transition-colors"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
            ))}
          </div>

          {/* Copyright */}
          <div className="border-t border-gray-100 pt-8 pb-12">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className={shared.text.caption}>
                © {new Date().getFullYear()} Everything School. All rights reserved.
              </p>
              <div className="flex items-center space-x-6">
                <Link href="#" className="text-gray-600 hover:text-primary-600 transition-colors">
                  Twitter
                </Link>
                <Link href="#" className="text-gray-600 hover:text-primary-600 transition-colors">
                  LinkedIn
                </Link>
                <Link href="#" className="text-gray-600 hover:text-primary-600 transition-colors">
                  Facebook
                </Link>
            </div>
            </div>
            </div>
          </div>
        </div>
      </footer>
  );
}; 