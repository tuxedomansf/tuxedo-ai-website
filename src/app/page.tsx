import { Metadata } from 'next';
import { lazy, Suspense } from 'react';
import HeroSection from '@/components/sections/HeroSection';
import ServicesSection from '@/components/sections/ServicesSection';

// Lazy load below-the-fold sections
const CaseStudiesSection = lazy(() => import('@/components/sections/CaseStudiesSection'));
const TestimonialsSection = lazy(() => import('@/components/sections/TestimonialsSection'));

// Loading fallback component
const SectionFallback = () => (
  <div className="min-h-[400px] flex items-center justify-center bg-gray-50">
    <div className="animate-pulse flex space-x-4">
      <div className="rounded-full bg-gray-300 h-10 w-10"></div>
      <div className="flex-1 space-y-2 py-1">
        <div className="h-4 bg-gray-300 rounded w-3/4"></div>
        <div className="space-y-2">
          <div className="h-4 bg-gray-300 rounded"></div>
          <div className="h-4 bg-gray-300 rounded w-5/6"></div>
        </div>
      </div>
    </div>
  </div>
);

export const metadata: Metadata = {
  title: "Business AI Solutions & Consulting Services",
  description: "Transform your business with Tuxedo AI's cutting-edge solutions. Boost revenue with AI-powered finance scoring, fraud detection, churn prediction, and customer analytics.",
  keywords: ["AI solutions", "business AI", "finance scoring", "fraud detection", "churn prediction", "customer analytics", "machine learning consulting", "predictive analytics"],
  openGraph: {
    title: "Business AI Solutions & Consulting Services | Tuxedo AI",
    description: "Transform your business with Tuxedo AI's cutting-edge solutions. Boost revenue with AI-powered finance scoring, fraud detection, churn prediction, and customer analytics.",
    url: "https://tuxedoai.com",
    images: [
      {
        url: "/images/home-og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Tuxedo AI Business Solutions Dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Business AI Solutions & Consulting Services | Tuxedo AI",
    description: "Transform your business with Tuxedo AI's cutting-edge solutions. Boost revenue with AI-powered finance scoring, fraud detection, churn prediction, and customer analytics.",
    images: ["/images/home-twitter-image.jpg"],
  },
  alternates: {
    canonical: "https://tuxedoai.com",
  },
};

export default function Home() {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Tuxedo AI",
    "url": "https://tuxedoai.com",
    "description": "Transform your business with cutting-edge AI solutions. Specializing in finance scoring, fraud detection, churn prediction, and customer analytics.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://tuxedoai.com/solutions?search={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "AI Business Solutions",
    "description": "Comprehensive AI solutions for business transformation including finance scoring, fraud detection, churn prediction, and customer analytics.",
    "provider": {
      "@type": "Organization",
      "name": "Tuxedo AI"
    },
    "serviceType": "AI Consulting",
    "areaServed": "Worldwide",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "AI Solutions",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "AI-Powered Credit Scoring",
            "description": "Reduce default rates and improve loan approvals with advanced AI algorithms"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Intelligent Fraud Detection",
            "description": "Real-time fraud prevention with high accuracy AI models"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Predictive Churn Prevention",
            "description": "Identify at-risk customers before they leave with predictive analytics"
          }
        }
      ]
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteSchema)
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(serviceSchema)
        }}
      />
      <HeroSection />
      <ServicesSection />
      <Suspense fallback={<SectionFallback />}>
        <CaseStudiesSection />
      </Suspense>
      <Suspense fallback={<SectionFallback />}>
        <TestimonialsSection />
      </Suspense>
    </>
  );
}
