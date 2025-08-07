import Link from 'next/link';
import { Mail, Phone, MapPin, Linkedin, Twitter, Github } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company: [
      { name: 'About Us', href: '/about' },
      { name: 'Solutions', href: '/solutions' },
      { name: 'Case Studies', href: '/case-studies' },
      { name: 'Contact', href: '/contact' },
    ],
    solutions: [
      { name: 'Finance Scoring', href: '/solutions#finance-scoring' },
      { name: 'Upselling & Cross-selling', href: '/solutions#upselling' },
      { name: 'Churn Prediction', href: '/solutions#churn-prediction' },
      { name: 'Fraud Detection', href: '/solutions#fraud-detection' },
    ],
    resources: [
      { name: 'Blog', href: '/blog' },
      { name: 'Documentation', href: '/docs' },
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
    ],
  };

  const socialLinks = [
    { name: 'LinkedIn', href: '#', icon: Linkedin },
    { name: 'Twitter', href: '#', icon: Twitter },
    { name: 'GitHub', href: '#', icon: Github },
  ];

  return (
    <footer id="footer" className="bg-gray-900 text-white" role="contentinfo">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 sm:gap-8">
          {/* Company Info */}
          <div className="sm:col-span-2 lg:col-span-2">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center" aria-hidden="true">
                <span className="text-white font-bold text-lg">T</span>
              </div>
              <span className="ml-3 text-xl font-bold">Tuxedo AI</span>
            </div>
            <p className="text-gray-300 mb-4 sm:mb-6 max-w-md text-sm sm:text-base">
              Empowering businesses with cutting-edge AI solutions for finance, 
              customer engagement, and fraud prevention. Transform your data into 
              actionable insights.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-2 text-xs sm:text-sm text-gray-300">
              <div className="flex items-center">
                <Mail size={16} className="mr-2 flex-shrink-0" aria-hidden="true" />
                <a href="mailto:hello@tuxedoai.com" className="hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded">
                  hello@tuxedoai.com
                </a>
              </div>
              <div className="flex items-center">
                <Phone size={16} className="mr-2 flex-shrink-0" aria-hidden="true" />
                <a href="tel:+15551234567" className="hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded">
                  +1 (555) 123-4567
                </a>
              </div>
              <div className="flex items-center">
                <MapPin size={16} className="mr-2 flex-shrink-0" aria-hidden="true" />
                <span>San Francisco, CA</span>
              </div>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Company</h3>
            <nav aria-label="Company links">
              <ul className="space-y-2">
                {footerLinks.company.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-gray-300 hover:text-white transition-colors duration-200 text-sm sm:text-base touch-manipulation py-1 block focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Solutions Links */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Solutions</h3>
            <nav aria-label="Solutions links">
              <ul className="space-y-2">
                {footerLinks.solutions.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-gray-300 hover:text-white transition-colors duration-200 text-sm sm:text-base touch-manipulation py-1 block focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Resources</h3>
            <nav aria-label="Resources links">
              <ul className="space-y-2">
                {footerLinks.resources.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-gray-300 hover:text-white transition-colors duration-200 text-sm sm:text-base touch-manipulation py-1 block focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="border-t border-gray-800 mt-6 sm:mt-8 pt-6 sm:pt-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div className="mb-4 md:mb-0">
              <h3 className="text-base sm:text-lg font-semibold mb-2">Stay Updated</h3>
              <p className="text-gray-300 text-xs sm:text-sm">
                Get the latest AI insights and updates delivered to your inbox.
              </p>
            </div>
            <form className="flex flex-col sm:flex-row w-full md:w-auto gap-2 sm:gap-0" aria-label="Newsletter signup">
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input
                type="email"
                id="newsletter-email"
                placeholder="Enter your email"
                className="flex-1 md:w-64 px-4 py-3 sm:py-2 bg-gray-800 border border-gray-700 rounded-2xl sm:rounded-l-2xl sm:rounded-r-none text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 text-sm sm:text-base"
                required
                aria-describedby="newsletter-description"
              />
              <button 
                type="submit"
                className="bg-blue-600 text-white px-6 py-3 sm:py-2 rounded-2xl sm:rounded-r-2xl sm:rounded-l-none hover:bg-blue-700 transition-colors duration-200 font-medium touch-manipulation text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                aria-label="Subscribe to newsletter"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-800 mt-6 sm:mt-8 pt-6 sm:pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-xs sm:text-sm mb-4 md:mb-0 text-center md:text-left">
            © {currentYear} Tuxedo AI. All rights reserved.
          </p>
          
          {/* Social Links */}
          <nav aria-label="Social media links">
            <div className="flex space-x-4">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <Link
                    key={social.name}
                    href={social.href}
                    className="text-gray-400 hover:text-white transition-colors duration-200 p-2 touch-manipulation focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 rounded"
                    aria-label={`Follow us on ${social.name}`}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </footer>
  );
}