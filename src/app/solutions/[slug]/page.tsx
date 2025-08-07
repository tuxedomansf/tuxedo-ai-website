import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getSolutionBySlug, getSolutionsByCategory, getSolutionsByIndustry, solutions } from '@/data/solutions';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Check, ChevronRight, BarChart3, Lightbulb, Target, Phone } from 'lucide-react';
import SolutionTracker from '@/components/ui/SolutionTracker';
import TrackedLink from '@/components/ui/TrackedLink';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return solutions.map((solution) => ({
    slug: solution.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);

  if (!solution) {
    return {
      title: 'Solution Not Found',
    };
  }

  return {
    title: `${solution.title} - AI Solution`,
    description: solution.problemStatement,
    keywords: [solution.category, ...solution.industry, 'AI Solution', 'Tuxedo AI', 'machine learning', 'artificial intelligence'],
    openGraph: {
      title: `${solution.title} - AI Solution | Tuxedo AI`,
      description: solution.problemStatement,
      url: `https://tuxedoai.com/solutions/${solution.slug}`,
      images: [
        {
          url: solution.image,
          width: 1200,
          height: 630,
          alt: solution.title,
        },
      ],
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${solution.title} - AI Solution | Tuxedo AI`,
      description: solution.problemStatement,
      images: [solution.image],
    },
    alternates: {
      canonical: `https://tuxedoai.com/solutions/${solution.slug}`,
    },
  };
}

export default async function SolutionDetailPage({ params }: Props) {
  const { slug } = await params;
  const solution = getSolutionBySlug(slug);

  if (!solution) {
    notFound();
  }

  // Track solution view (this will be executed on the server, so we'll add client-side tracking)
  // We'll add a client component for this

  // Get related solutions by category or industry
  const categoryRelated = getSolutionsByCategory(solution.category)
    .filter(s => s.id !== solution.id);
    
  // If not enough solutions from the same category, add some from the same industry
  let relatedSolutions = [...categoryRelated];
  if (relatedSolutions.length < 3 && solution.industry.length > 0) {
    const industryRelated = getSolutionsByIndustry(solution.industry[0])
      .filter(s => s.id !== solution.id && !relatedSolutions.some(r => r.id === s.id));
    relatedSolutions = [...relatedSolutions, ...industryRelated].slice(0, 3);
  }

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": solution.title,
    "description": solution.problemStatement,
    "category": solution.category,
    "brand": {
      "@type": "Brand",
      "name": "Tuxedo AI"
    },
    "offers": {
      "@type": "Offer",
      "availability": "https://schema.org/InStock",
      "price": "0",
      "priceCurrency": "USD",
      "seller": {
        "@type": "Organization",
        "name": "Tuxedo AI"
      }
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.8",
      "reviewCount": "127"
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://tuxedoai.com"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Solutions",
        "item": "https://tuxedoai.com/solutions"
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": solution.title,
        "item": `https://tuxedoai.com/solutions/${solution.slug}`
      }
    ]
  };

  return (
    <>
      <SolutionTracker solutionName={solution.title} category={solution.category} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productSchema)
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema)
        }}
      />
      
      <main className="min-h-screen">
        {/* Hero Section */}
        <section className="bg-gradient-to-b from-blue-50 to-white pt-20 pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-6">
              <Link 
                href="/solutions" 
                className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to all solutions
              </Link>
            </div>
            
            <div className="flex flex-col lg:flex-row gap-8 items-center">
              <div className="lg:w-1/2">
                <div className="flex items-center mb-4">
                  <span className="bg-blue-600 text-white text-sm px-3 py-1 rounded-full mr-3">
                    {solution.category}
                  </span>
                  <div className="flex items-center text-sm text-gray-500">
                    <span>Solutions</span>
                    <ChevronRight className="h-4 w-4 mx-1" />
                    <span>{solution.category}</span>
                  </div>
                </div>
                
                <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                  {solution.title}
                </h1>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {solution.industry.map((ind) => (
                    <span
                      key={ind}
                      className="bg-gray-100 text-gray-700 text-sm px-3 py-1 rounded-full"
                    >
                      {ind}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="lg:w-1/2">
                <div className="relative h-64 lg:h-80 w-full rounded-2xl overflow-hidden shadow-lg">
                  <Image
                    src={solution.image}
                    alt={solution.title}
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Content Section */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2">
                {/* Problem Statement */}
                <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
                  <div className="flex items-center mb-4">
                    <div className="bg-red-100 p-3 rounded-full mr-4">
                      <Target className="h-6 w-6 text-red-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">The Problem</h2>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {solution.problemStatement}
                  </p>
                </div>
                
                {/* AI Approach */}
                <div className="bg-white rounded-2xl shadow-md p-8 mb-8">
                  <div className="flex items-center mb-4">
                    <div className="bg-blue-100 p-3 rounded-full mr-4">
                      <Lightbulb className="h-6 w-6 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Our AI Approach</h2>
                  </div>
                  <p className="text-gray-700 leading-relaxed">
                    {solution.approach}
                  </p>
                </div>
                
                {/* Benefits */}
                <div className="bg-white rounded-2xl shadow-md p-8">
                  <div className="flex items-center mb-4">
                    <div className="bg-green-100 p-3 rounded-full mr-4">
                      <Check className="h-6 w-6 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Key Benefits</h2>
                  </div>
                  <ul className="space-y-4">
                    {solution.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start">
                        <div className="bg-green-100 p-1 rounded-full mr-3 mt-1">
                          <Check className="h-4 w-4 text-green-600" />
                        </div>
                        <span className="text-gray-700">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              
              {/* Sidebar */}
              <div className="lg:col-span-1">
                {/* KPIs */}
                <div className="bg-white rounded-2xl shadow-md p-6 mb-6">
                  <div className="flex items-center mb-4">
                    <div className="bg-purple-100 p-2 rounded-full mr-3">
                      <BarChart3 className="h-5 w-5 text-purple-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Key Performance Indicators</h3>
                  </div>
                  <ul className="space-y-3">
                    {solution.kpis.map((kpi, index) => (
                      <li key={index} className="bg-purple-50 px-4 py-3 rounded-lg text-gray-800">
                        {kpi}
                      </li>
                    ))}
                  </ul>
                </div>
                
                {/* Contact CTA */}
                <div className="bg-blue-600 rounded-2xl shadow-md p-6 text-white">
                  <h3 className="text-xl font-bold mb-3">Ready to transform your business?</h3>
                  <p className="mb-6 text-blue-100">
                    Our team of AI experts is ready to help you implement this solution for your specific business needs.
                  </p>
                  <TrackedLink 
                    href="/contact" 
                    className="block w-full bg-white text-blue-600 text-center py-3 px-4 rounded-xl font-medium hover:bg-blue-50 transition-colors"
                    trackingData={{
                      solutionName: solution.title,
                      ctaType: 'contact_sales'
                    }}
                  >
                    Contact Sales
                  </TrackedLink>
                </div>
              </div>
            </div>
          </div>
        </section>
        
        {/* Related Solutions Section */}
        {relatedSolutions.length > 0 && (
          <section className="py-16 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Related Solutions</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {relatedSolutions.map((relatedSolution) => (
                  <div
                    key={relatedSolution.id}
                    className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div className="relative h-48 w-full">
                      <Image
                        src={relatedSolution.image}
                        alt={relatedSolution.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="p-6">
                      <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full mb-3">
                        {relatedSolution.category}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{relatedSolution.title}</h3>
                      <p className="text-gray-600 mb-4 line-clamp-2">{relatedSolution.problemStatement}</p>
                      <Link
                        href={`/solutions/${relatedSolution.slug}`}
                        className="inline-flex items-center text-blue-600 font-medium hover:text-blue-800 transition-colors"
                        aria-label={`Learn more about ${relatedSolution.title}`}
                      >
                        Learn more
                        <ChevronRight className="h-4 w-4 ml-1" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
        
        {/* Contact Section */}
        <section className="py-16 bg-blue-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to implement this solution?</h2>
              <p className="text-xl text-gray-600 mb-8">
                Our team of AI experts is ready to help you transform your business with {solution.title}.
              </p>
              <TrackedLink
                href="/contact"
                className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors"
                aria-label="Contact our sales team"
                trackingData={{
                  solutionName: solution.title,
                  ctaType: 'contact_sales'
                }}
              >
                <Phone className="h-5 w-5 mr-2" />
                Contact Sales Team
              </TrackedLink>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}