import type { MetadataRoute } from 'next';
import { getAllSeoPages } from '@/lib/seo-pages';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';
const apiBase =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:4000/api/v1';

export const revalidate = 3600;

async function fetchLiveHotelSlugs(): Promise<Array<{ slug: string; updatedAt?: string }>> {
  const results: Array<{ slug: string; updatedAt?: string }> = [];
  try {
    for (let page = 1; page <= 10; page++) {
      const res = await fetch(`${apiBase}/hotels?page=${page}&limit=100`, {
        next: { revalidate: 3600 },
      });
      if (!res.ok) break;
      const json = (await res.json()) as {
        data?: Array<{ slug?: string; updatedAt?: string }>;
        meta?: { totalPages?: number };
      };
      const items = json?.data || [];
      if (items.length === 0) break;
      for (const h of items) {
        if (h.slug) results.push({ slug: h.slug, updatedAt: h.updatedAt });
      }
      if (page >= (json?.meta?.totalPages ?? 1)) break;
    }
  } catch {
    // Graceful fallback if API is unreachable during build time
  }
  return results;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { path: '', freq: 'daily' as const, priority: 1.0 },
    { path: '/hotels', freq: 'daily' as const, priority: 0.95 },
    { path: '/weddings', freq: 'daily' as const, priority: 0.95 },
    { path: '/banquets', freq: 'daily' as const, priority: 0.9 },
    { path: '/vendors', freq: 'weekly' as const, priority: 0.85 },
    { path: '/partner-register', freq: 'weekly' as const, priority: 0.8 },
    { path: '/about', freq: 'monthly' as const, priority: 0.7 },
    { path: '/contact', freq: 'monthly' as const, priority: 0.75 },
    { path: '/faq', freq: 'weekly' as const, priority: 0.75 },
    { path: '/sitemap-html', freq: 'weekly' as const, priority: 0.7 },
    { path: '/privacy', freq: 'yearly' as const, priority: 0.4 },
    { path: '/terms', freq: 'yearly' as const, priority: 0.4 },
    { path: '/cancellation-policy', freq: 'yearly' as const, priority: 0.4 },
  ].map((r) => ({
    url: `${siteUrl}${r.path}`,
    lastModified: now,
    changeFrequency: r.freq,
    priority: r.priority,
  }));

  const liveHotels = await fetchLiveHotelSlugs();
  const hotelRoutes: MetadataRoute.Sitemap = liveHotels.map((h) => ({
    url: `${siteUrl}/hotels/${h.slug}`,
    lastModified: h.updatedAt ? new Date(h.updatedAt) : now,
    changeFrequency: 'weekly',
    priority: 0.88,
  }));

  const seoRoutes: MetadataRoute.Sitemap = getAllSeoPages().map((p) => {
    const isPriority =
      p.categoryGroup.includes('Primary High Intent') ||
      p.categoryGroup.includes('Destination Weddings') ||
      p.categoryGroup.includes('Odisha Wedding') ||
      p.categoryGroup.includes('Bhubaneswar') ||
      p.categoryGroup.includes('Puri');
    return {
      url: `${siteUrl}/explore/${p.slug}`,
      lastModified: now,
      changeFrequency: isPriority ? 'weekly' : 'monthly',
      priority: isPriority ? 0.85 : 0.72,
    };
  });

  return [...staticRoutes, ...hotelRoutes, ...seoRoutes];
}
