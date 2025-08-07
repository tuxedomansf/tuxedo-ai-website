import { Metadata } from 'next';
import Link from 'next/link';
import ContactForm from '@/components/ui/ContactForm';
import SEOHead from '@/components/ui/SEOHead';
import { Mail, Phone, MapPin, Clock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact Us - Tuxedo AI | Get Started with AI Solutions',
  description: 'Contact Tuxedo AI to discuss your business AI needs. Get expert consultation on credit scoring, fraud detection, churn prediction, and more.',
  keywords: ['contact tuxedo ai', 'ai consultation', 'business ai solutions', 'ai implementation'],
};

export default function ContactPage() {
  return (
    <>
      <SEOHead 
        title="Contact Us - Tuxedo AI"
        description="Contact Tuxedo AI to discuss your business AI needs. Get expert consultation on credit scoring, fraud detection, churn prediction, and more."
        keywords="contact tuxedo ai, ai consultation, business ai solutions, ai implementation"
      />
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Hero Section */}
        <section className="pt-24 pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                Get Started with <span className="text-blue-600">Tuxedo AI</span>
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Ready to transform your business with AI? Contact our experts to discuss your specific needs 
                and discover how our solutions can drive growth and efficiency.
              </p>
            </div>
          </div>
        </section>

        {/* Main Content */}
        <section className="pb-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-12">
              {/* Contact Form */}
              <div className="bg-white rounded-3xl shadow-xl p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Send us a Message</h2>
                <ContactForm />
              </div>

              {/* Contact Information */}
              <div className="space-y-8">
                <div className="bg-white rounded-3xl shadow-xl p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Get in Touch</h2>
                  <div className="space-y-6">
                    <div className="flex items-start space-x-4">
                      <div className="bg-blue-100 p-3 rounded-2xl">
                        <Mail className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Email</h3>
                        <p className="text-gray-600">hello@tuxedoai.com</p>
                        <p className="text-sm text-gray-500">We&apos;ll respond within 24 hours</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4">
                      <div className="bg-blue-100 p-3 rounded-2xl">
                        <Phone className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Phone</h3>
                        <p className="text-gray-600">+1 (555) 123-4567</p>
                        <p className="text-sm text-gray-500">Mon-Fri, 9AM-6PM EST</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4">
                      <div className="bg-blue-100 p-3 rounded-2xl">
                        <MapPin className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Office</h3>
                        <p className="text-gray-600">
                          123 AI Innovation Drive<br />
                          Tech City, TC 12345<br />
                          United States
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4">
                      <div className="bg-blue-100 p-3 rounded-2xl">
                        <Clock className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Business Hours</h3>
                        <p className="text-gray-600">
                          Monday - Friday: 9:00 AM - 6:00 PM EST<br />
                          Saturday: 10:00 AM - 2:00 PM EST<br />
                          Sunday: Closed
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Links */}
                <div className="bg-white rounded-3xl shadow-xl p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Links</h2>
                  <div className="space-y-4">
                    <Link 
                      href="/solutions" 
                      className="block p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors"
                    >
                      <h3 className="font-semibold text-gray-900">Explore Solutions</h3>
                      <p className="text-sm text-gray-600">Browse our AI solutions by industry and use case</p>
                    </Link>
                    
                    <a 
                      href="/about" 
                      className="block p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors"
                    >
                      <h3 className="font-semibold text-gray-900">About Our Team</h3>
                      <p className="text-sm text-gray-600">Meet the experts behind Tuxedo AI</p>
                    </a>
                    
                    <div className="p-4 bg-blue-50 rounded-2xl">
                      <h3 className="font-semibold text-blue-900">Schedule a Demo</h3>
                      <p className="text-sm text-blue-700 mb-3">
                        See our AI solutions in action with a personalized demo
                      </p>
                      <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors">
                        Book Demo
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="pb-24">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-3xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Frequently Asked Questions</h2>
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">How quickly can we implement your AI solutions?</h3>
                  <p className="text-gray-600">
                    Implementation timelines vary based on complexity, but most solutions can be deployed within 4-8 weeks. 
                    We&apos;ll provide a detailed timeline during our initial consultation.
                  </p>
                </div>
                
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Do you offer custom AI development?</h3>
                  <p className="text-gray-600">
                    Yes, we specialize in custom AI solutions tailored to your specific business needs. 
                    Our team will work with you to develop solutions that integrate seamlessly with your existing systems.
                  </p>
                </div>
                
                <div className="border-b border-gray-200 pb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">What industries do you serve?</h3>
                  <p className="text-gray-600">
                    We serve finance, e-commerce, SaaS, banking, retail, and many other industries. 
                    Our solutions are adaptable to various business models and requirements.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">How do you ensure data security and privacy?</h3>
                  <p className="text-gray-600">
                    We follow industry-leading security practices including encryption, secure data handling, 
                    and compliance with regulations like GDPR and CCPA. Your data security is our top priority.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}