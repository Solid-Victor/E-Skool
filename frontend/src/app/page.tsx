'use client';

import { Hero } from '@/components/landing/Hero';
import { Benefits } from '@/components/landing/Benefits';
import { Features } from '@/components/landing/Features';
import { Stats } from '@/components/landing/Stats';
import { Partners } from '@/components/landing/Partners';
import { Footer } from '@/components/landing/Footer';
import { Navbar } from '@/components/landing/Navbar';
export default function Home() {
  return (
    <main className="bg-white">
      <Navbar />
      <Hero />
      <Benefits />
      <Features />
      <Stats />
      <Partners />
      <Footer />  
    </main>
  );
}

// Enable static rendering
export const dynamic = 'force-static';
