import { Metadata } from 'next';
import {LandingLayoutClient} from "@/components/layout";


export const metadata: Metadata = {
  title: 'Everything School - Modern School Management Platform',
  description: 'Transform your school management with Everything School. The all-in-one platform for administration, teaching, and parent communication.',
  metadataBase: new URL('https://everything-school.com'),
};

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LandingLayoutClient>{children}</LandingLayoutClient>;
} 