'use client';

import { motion } from 'framer-motion';
import ServiceCard from '@/components/ui/ServiceCard';
import { 
  LineChart, 
  TrendingUp, 
  UserMinus, 
  ShieldAlert, 
  DollarSign, 
  Users 
} from 'lucide-react';

export default function ServicesSection() {
  const services = [
    {
      title: 'Finance Scoring',
      description: 'AI-powered credit scoring that reduces defaults by 35% while approving 25% more qualified borrowers.',
      icon: <LineChart className="h-6 w-6 text-blue-600" />,
      href: '/solutions?category=Finance',
    },
    {
      title: 'Upselling & Cross-selling',
      description: 'Intelligent recommendation engines that increase average order value by 40% through personalized suggestions.',
      icon: <TrendingUp className="h-6 w-6 text-blue-600" />,
      href: '/solutions?category=Sales',
    },
    {
      title: 'Churn Prediction',
      description: 'Predictive models that identify at-risk customers weeks before they churn, reducing churn rates by 45%.',
      icon: <UserMinus className="h-6 w-6 text-blue-600" />,
      href: '/solutions?category=Retention',
    },
    {
      title: 'Fraud Detection',
      description: 'Real-time fraud detection that reduces false positives by 70% while catching sophisticated fraud patterns.',
      icon: <ShieldAlert className="h-6 w-6 text-blue-600" />,
      href: '/solutions?category=Security',
    },
    {
      title: 'Dynamic Pricing',
      description: 'AI-driven pricing optimization that increases revenue by 15-25% through real-time market analysis.',
      icon: <DollarSign className="h-6 w-6 text-blue-600" />,
      href: '/solutions?category=Pricing',
    },
    {
      title: 'Customer Lifetime Value',
      description: 'Predictive CLV models that improve marketing ROI by 40% through targeted customer acquisition.',
      icon: <Users className="h-6 w-6 text-blue-600" />,
      href: '/solutions?category=Analytics',
    },
  ];

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-gray-50" aria-labelledby="services-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="text-center mb-12 sm:mb-16"
        >
          <h2 id="services-heading" className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Our AI Solutions
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 max-w-3xl mx-auto">
            Cutting-edge artificial intelligence solutions designed to solve real business challenges
            and drive measurable results.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {services.map((service, index) => (
            <ServiceCard
              key={service.title}
              title={service.title}
              description={service.description}
              icon={service.icon}
              href={service.href}
              delay={index * 0.1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}