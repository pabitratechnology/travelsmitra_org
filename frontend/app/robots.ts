import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export default function robots(): MetadataRoute.Robots {
  const allowPaths = [
    '/',
    '/hotels/',
    '/weddings',
    '/banquets',
    '/vendors',
    '/explore/',
    '/about',
    '/contact',
    '/faq',
    '/sitemap-html',
    '/llms.txt',
  ];
  const disallowPaths = ['/dashboard/', '/api/', '/login', '/signup', '/forgot-password'];

  return {
    rules: [
      {
        userAgent: '*',
        allow: allowPaths,
        disallow: disallowPaths,
      },
      {
        userAgent: ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'],
        allow: allowPaths,
        disallow: disallowPaths,
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
