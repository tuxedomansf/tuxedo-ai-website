/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://tuxedoai.com',
  generateRobotsTxt: true,
  generateIndexSitemap: false,
  exclude: ['/api/*', '/admin/*', '/_next/*'],
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/admin/', '/_next/'],
      },
    ],
    additionalSitemaps: [
      'https://tuxedoai.com/sitemap.xml',
    ],
  },
  transform: async (config, path) => {
    // Custom priority and changefreq for different pages
    const customConfig = {
      '/': { priority: 1.0, changefreq: 'weekly' },
      '/solutions': { priority: 0.9, changefreq: 'weekly' },
      '/about': { priority: 0.8, changefreq: 'monthly' },
      '/contact': { priority: 0.7, changefreq: 'monthly' },
    };

    return {
      loc: path,
      changefreq: customConfig[path]?.changefreq || 'monthly',
      priority: customConfig[path]?.priority || 0.6,
      lastmod: new Date().toISOString(),
    };
  },
};