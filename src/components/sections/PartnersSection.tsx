'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { getPartnersByType } from '@/data/partners';

export default function PartnersSection() {
  const partnersList = getPartnersByType('partner');
  const certificationsList = getPartnersByType('certification');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5
      }
    }
  };

  const LogoGrid = ({ items, title }: { items: typeof partnersList; title: string }) => (
    <div className="mb-16">
      <motion.h3 
        className="text-2xl font-bold text-center mb-8 text-gray-900"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        {title}
      </motion.h3>
      <motion.div
        className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-items-center"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        {items.map((item) => (
          <motion.div
            key={item.id}
            variants={itemVariants}
            className="group relative"
          >
            <a
              href={item.website}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-6 rounded-2xl bg-white shadow-sm border border-gray-100 hover:shadow-lg hover:border-blue-200 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              aria-label={`Visit ${item.name} website`}
            >
              <div className="relative w-24 h-24 mx-auto mb-4 grayscale group-hover:grayscale-0 transition-all duration-300">
                <Image
                  src={item.logo}
                  alt={`${item.name} logo`}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 96px, 96px"
                />
              </div>
              <h4 className="text-sm font-medium text-gray-900 text-center mb-2 group-hover:text-blue-600 transition-colors">
                {item.name}
              </h4>
              <p className="text-xs text-gray-600 text-center leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                {item.description}
              </p>
            </a>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );

  return (
    <section className="py-20 bg-gray-50" aria-labelledby="partners-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 
            id="partners-heading"
            className="text-4xl font-bold text-gray-900 mb-4"
          >
            Partners & Certifications
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We work with industry-leading partners and maintain the highest standards 
            of security and compliance to deliver exceptional AI solutions.
          </p>
        </motion.div>

        <LogoGrid items={partnersList} title="Technology Partners" />
        <LogoGrid items={certificationsList} title="Certifications & Compliance" />
      </div>
    </section>
  );
}