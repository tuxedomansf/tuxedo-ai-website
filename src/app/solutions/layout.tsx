import { Metadata } from 'next';

export const metadata: Metadata = {
  title: "AI Solutions by Industry & Use Case",
  description: "Explore Tuxedo AI's comprehensive suite of AI solutions. Find the perfect AI solution for your industry including finance, e-commerce, SaaS, banking, and retail.",
  keywords: ["AI solutions", "business AI", "industry AI", "finance AI", "e-commerce AI", "SaaS AI", "banking AI", "retail AI", "machine learning solutions"],
  openGraph: {
    title: "AI Solutions by Industry & Use Case | Tuxedo AI",
    description: "Explore Tuxedo AI's comprehensive suite of AI solutions. Find the perfect AI solution for your industry including finance, e-commerce, SaaS, banking, and retail.",
    url: "https://tuxedoai.com/solutions",
    images: [
      {
        url: "/images/solutions-og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Tuxedo AI Solutions Overview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Solutions by Industry & Use Case | Tuxedo AI",
    description: "Explore Tuxedo AI's comprehensive suite of AI solutions. Find the perfect AI solution for your industry including finance, e-commerce, SaaS, banking, and retail.",
    images: ["/images/solutions-twitter-image.jpg"],
  },
  alternates: {
    canonical: "https://tuxedoai.com/solutions",
  },
};

export default function SolutionsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const solutionsSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "AI Solutions",
    "description": "Comprehensive AI solutions for business transformation across multiple industries",
    "url": "https://tuxedoai.com/solutions",
    "mainEntity": {
      "@type": "ItemList",
      "name": "AI Business Solutions",
      "description": "List of AI solutions offered by Tuxedo AI",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "item": {
            "@type": "Service",
            "name": "AI-Powered Credit Scoring",
            "description": "Reduce default rates and improve loan approvals"
          }
        },
        {
          "@type": "ListItem",
          "position": 2,
          "item": {
            "@type": "Service",
            "name": "Intelligent Upselling & Cross-selling",
            "description": "Increase revenue through personalized recommendations"
          }
        },
        {
          "@type": "ListItem",
          "position": 3,
          "item": {
            "@type": "Service",
            "name": "Predictive Churn Prevention",
            "description": "Identify at-risk customers before they leave"
          }
        },
        {
          "@type": "ListItem",
          "position": 4,
          "item": {
            "@type": "Service",
            "name": "Advanced Fraud Detection",
            "description": "Real-time fraud prevention with high accuracy"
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
          __html: JSON.stringify(solutionsSchema)
        }}
      />
      {children}
    </>
  );
}