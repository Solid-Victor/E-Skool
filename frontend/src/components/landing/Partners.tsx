'use client';

import Image from 'next/image';

const partners = [
  { name: 'Partner 1', logo: '/images/partners/partner1.svg' },
  { name: 'Partner 2', logo: '/images/partners/partner2.svg' },
  { name: 'Partner 3', logo: '/images/partners/partner3.svg' },
  { name: 'Partner 4', logo: '/images/partners/partner4.svg' },
  { name: 'Partner 5', logo: '/images/partners/partner5.svg' }
];

export const Partners = () => {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <h2 className="text-2xl font-semibold text-center text-gray-600 mb-12">
          Trusted by Leading Educational Institutions
        </h2>
        <div className="flex flex-wrap justify-center items-center gap-12">
          {partners.map((partner, index) => (
            <div key={index} className="w-40 h-20 relative grayscale hover:grayscale-0 transition-all">
              <Image
                src={partner.logo}
                alt={partner.name}
                fill
                className="object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}; 