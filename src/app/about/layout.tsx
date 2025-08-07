import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "About Tuxedo AI - Expert AI Consulting Team",
  description: "Meet the expert team behind Tuxedo AI. Learn about our mission, vision, and commitment to transforming businesses with cutting-edge AI solutions.",
  keywords: ["about tuxedo ai", "AI consulting team", "AI experts", "machine learning consultants", "business AI specialists", "artificial intelligence company"],
  openGraph: {
    title: "About Tuxedo AI - Expert AI Consulting Team",
    description: "Meet the expert team behind Tuxedo AI. Learn about our mission, vision, and commitment to transforming businesses with cutting-edge AI solutions.",
    url: "https://tuxedoai.com/about",
    images: [
      {
        url: "/images/about-og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Tuxedo AI Team",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Tuxedo AI - Expert AI Consulting Team",
    description: "Meet the expert team behind Tuxedo AI. Learn about our mission, vision, and commitment to transforming businesses with cutting-edge AI solutions.",
    images: ["/images/about-twitter-image.jpg"],
  },
  alternates: {
    canonical: "https://tuxedoai.com/about",
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const aboutSchema = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "name": "About Tuxedo AI",
    "description": "Learn about Tuxedo AI's mission, vision, and expert team dedicated to transforming businesses with AI solutions",
    "url": "https://tuxedoai.com/about",
    "mainEntity": {
      "@type": "Organization",
      "name": "Tuxedo AI",
      "description": "Expert AI consulting company specializing in business transformation through artificial intelligence",
      "foundingDate": "2023",
      "founder": [
        {
          "@type": "Person",
          "name": "AI Expert Team"
        }
      ],
      "knowsAbout": [
        "Artificial Intelligence",
        "Machine Learning",
        "Business Intelligence",
        "Predictive Analytics"
      ]
    }
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(aboutSchema)
        }}
      />
      {children}
    </>
  );
}