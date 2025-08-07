import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { lazy, Suspense } from "react";

// Lazy load ChatWidget since it's not immediately needed
const ChatWidget = lazy(() => import("@/components/ui/ChatWidget"));
import SkipLinks from "@/components/ui/SkipLinks";
import ClientOnly from "@/components/ui/ClientOnly";
import GoogleAnalytics from "@/components/ui/GoogleAnalytics";
import AnalyticsProvider from "@/components/ui/AnalyticsProvider";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import ServiceWorkerRegistration from "@/components/ui/ServiceWorkerRegistration";
import WebVitals from "@/components/ui/WebVitals";
import { initPerformanceMonitoring } from "@/lib/performance";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: 'swap',
  preload: true,
  fallback: ['system-ui', 'arial'],
});

export const metadata: Metadata = {
  title: {
    default: "Tuxedo AI - Business AI Solutions & Consulting",
    template: "%s | Tuxedo AI"
  },
  description: "Transform your business with cutting-edge AI solutions. Specializing in finance scoring, fraud detection, churn prediction, upselling, and customer analytics.",
  keywords: ["AI consulting", "machine learning", "business intelligence", "finance scoring", "fraud detection", "churn prediction", "artificial intelligence", "predictive analytics", "customer analytics", "business automation"],
  authors: [{ name: "Tuxedo AI", url: "https://tuxedoai.com" }],
  creator: "Tuxedo AI",
  publisher: "Tuxedo AI",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://tuxedoai.com",
    siteName: "Tuxedo AI",
    title: "Tuxedo AI - Business AI Solutions & Consulting",
    description: "Transform your business with cutting-edge AI solutions. Specializing in finance scoring, fraud detection, churn prediction, and customer analytics.",
    images: [
      {
        url: "/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Tuxedo AI - Business AI Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tuxedo AI - Business AI Solutions & Consulting",
    description: "Transform your business with cutting-edge AI solutions. Specializing in finance scoring, fraud detection, churn prediction, and customer analytics.",
    images: ["/images/twitter-image.jpg"],
    creator: "@tuxedo_ai",
    site: "@tuxedo_ai",
  },
  verification: {
    google: "your-google-verification-code",
    yandex: "your-yandex-verification-code",
    yahoo: "your-yahoo-verification-code",
  },
  alternates: {
    canonical: "https://tuxedoai.com",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Tuxedo AI",
    "description": "Transform your business with cutting-edge AI solutions. Specializing in finance scoring, fraud detection, churn prediction, and customer analytics.",
    "url": "https://tuxedoai.com",
    "logo": "https://tuxedoai.com/images/logo.png",
    "image": "https://tuxedoai.com/images/og-image.jpg",
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+1-555-123-4567",
      "contactType": "customer service",
      "email": "hello@tuxedoai.com",
      "availableLanguage": "English"
    },
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "San Francisco",
      "addressRegion": "CA",
      "addressCountry": "US"
    },
    "sameAs": [
      "https://linkedin.com/company/tuxedo-ai",
      "https://twitter.com/tuxedo_ai"
    ],
    "foundingDate": "2023",
    "numberOfEmployees": "10-50",
    "industry": "Artificial Intelligence",
    "knowsAbout": [
      "Artificial Intelligence",
      "Machine Learning",
      "Business Intelligence",
      "Predictive Analytics",
      "Finance Scoring",
      "Fraud Detection",
      "Churn Prediction"
    ]
  };

  return (
    <html lang="en">
      <head>
        {/* Resource hints for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.google-analytics.com" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        
        {/* Preload critical resources */}
        <link rel="preload" href="/images/logo.png" as="image" type="image/png" />
        
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema)
          }}
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased min-h-screen flex flex-col`} suppressHydrationWarning={true}>
        <script
          dangerouslySetInnerHTML={{
            __html: `(${initPerformanceMonitoring.toString()})();`
          }}
        />
        <GoogleAnalytics measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-XXXXXXXXXX'} />
        <ServiceWorkerRegistration />
        <ErrorBoundary>
          <AnalyticsProvider>
            <WebVitals />
            <SkipLinks />
            <Header />
            <main id="main-content" className="flex-1" role="main">
              {children}
            </main>
            <Footer />
            <ClientOnly>
              <Suspense fallback={null}>
                <ChatWidget />
              </Suspense>
            </ClientOnly>
          </AnalyticsProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
