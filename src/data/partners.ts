export interface Partner {
  id: string;
  name: string;
  logo: string;
  website: string;
  type: 'partner' | 'certification';
  description: string;
}

export const partners: Partner[] = [
  {
    id: 'aws',
    name: 'Amazon Web Services',
    logo: '/partners/aws-logo.svg',
    website: 'https://aws.amazon.com',
    type: 'partner',
    description: 'AWS Advanced Consulting Partner for cloud infrastructure and AI services'
  },
  {
    id: 'microsoft',
    name: 'Microsoft Azure',
    logo: '/partners/azure-logo.svg',
    website: 'https://azure.microsoft.com',
    type: 'partner',
    description: 'Microsoft Gold Partner for AI and machine learning solutions'
  },
  {
    id: 'google-cloud',
    name: 'Google Cloud',
    logo: '/partners/gcp-logo.svg',
    website: 'https://cloud.google.com',
    type: 'partner',
    description: 'Google Cloud Premier Partner for AI and data analytics'
  },
  {
    id: 'openai',
    name: 'OpenAI',
    logo: '/partners/openai-logo.svg',
    website: 'https://openai.com',
    type: 'partner',
    description: 'Strategic partner for advanced AI model integration'
  },
  {
    id: 'iso-27001',
    name: 'ISO 27001',
    logo: '/certifications/iso-27001.svg',
    website: 'https://www.iso.org/isoiec-27001-information-security.html',
    type: 'certification',
    description: 'Information Security Management System certification'
  },
  {
    id: 'soc2',
    name: 'SOC 2 Type II',
    logo: '/certifications/soc2.svg',
    website: 'https://www.aicpa.org/interestareas/frc/assuranceadvisoryservices/aicpasoc2report.html',
    type: 'certification',
    description: 'Security, availability, and confidentiality compliance'
  },
  {
    id: 'gdpr',
    name: 'GDPR Compliant',
    logo: '/certifications/gdpr.svg',
    website: 'https://gdpr.eu/',
    type: 'certification',
    description: 'General Data Protection Regulation compliance'
  },
  {
    id: 'hipaa',
    name: 'HIPAA Compliant',
    logo: '/certifications/hipaa.svg',
    website: 'https://www.hhs.gov/hipaa/index.html',
    type: 'certification',
    description: 'Health Insurance Portability and Accountability Act compliance'
  }
];

export const getPartnersByType = (type: 'partner' | 'certification') => {
  return partners.filter(partner => partner.type === type);
};