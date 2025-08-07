import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/admin/', '/_next/', '/debug/'],
    },
    sitemap: 'https://tuxedoai.com/sitemap.xml',
  };
}