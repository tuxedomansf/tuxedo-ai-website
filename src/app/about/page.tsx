import { Metadata } from 'next';
import CompanyOverview from '@/components/sections/CompanyOverview';
import TeamSection from '@/components/sections/TeamSection';
import Timeline from '@/components/sections/Timeline';
import PartnersSection from '@/components/sections/PartnersSection';

export const metadata: Metadata = {
  title: 'About Us - Tuxedo AI Consultant for Business',
  description: 'Learn about Tuxedo AI\'s mission, vision, and team of experts delivering cutting-edge AI solutions for businesses.',
  openGraph: {
    title: 'About Us - Tuxedo AI Consultant for Business',
    description: 'Learn about Tuxedo AI\'s mission, vision, and team of experts delivering cutting-edge AI solutions for businesses.',
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen">
      <CompanyOverview />
      <TeamSection />
      <Timeline />
      <PartnersSection />
    </main>
  );
}