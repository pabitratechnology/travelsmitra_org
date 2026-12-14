import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/hotels/', '/weddings', '/banquets', '/vendors', '/explore/', '/about', '/contact', '/faq', '/sitemap-html'],
        disallow: ['/dashboard/', '/api/', '/login', '/signup', '/forgot-password'],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
