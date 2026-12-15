import type { Metadata } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';
const apiBase =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:4000/api/v1';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const canonicalUrl = `${siteUrl}/hotels/${params.slug}`;
  try {
    const res = await fetch(`${apiBase}/hotels/${params.slug}`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const json = (await res.json()) as {
        data?: {
          name?: string;
          displayName?: string | null;
          city?: string;
          state?: string;
          tagline?: string;
          description?: string;
          starRating?: number;
          images?: Array<{ url?: string }>;
          seo?: {
            metaTitle?: string | null;
            metaDescription?: string | null;
            focusKeyword?: string | null;
            secondaryKeywords?: string | null;
            canonicalUrl?: string | null;
            robotsIndex?: boolean | null;
          } | null;
        };
      };
      const h = json?.data;
      if (h?.name) {
        const title =
          h.seo?.metaTitle?.trim() ||
          `${h.displayName || h.name}, ${h.city || 'India'} | ${h.starRating || 4}-Star Stay & Wedding Quotes`;
        const description =
          h.seo?.metaDescription?.trim() ||
          h.tagline ||
          h.description?.slice(0, 155) ||
          `Book verified rooms, banquet halls, and wedding blocks at ${h.name} in ${h.city}, ${h.state} via Hotel Travel Mitra.`;
        const keywordList = [
          h.seo?.focusKeyword,
          ...(h.seo?.secondaryKeywords ? h.seo.secondaryKeywords.split(',').map((k) => k.trim()) : []),
        ].filter((k): k is string => Boolean(k));

        return {
          title,
          description,
          ...(keywordList.length > 0 ? { keywords: keywordList } : {}),
          alternates: { canonical: h.seo?.canonicalUrl?.trim() || canonicalUrl },
          robots: {
            index: h.seo?.robotsIndex !== false,
            follow: true,
          },
          openGraph: {
            title,
            description,
            url: canonicalUrl,
            type: 'website',
            images: h.images?.[0]?.url ? [{ url: h.images[0].url }] : undefined,
          },
        };
      }
    }
  } catch {
    // Graceful fallback if API is unreachable
  }

  return {
    title: 'Property Details & Verified Quotation | Hotel Travel Mitra',
    description: 'Check live room availability, amenities, banquet spaces, and verified tariffs on Hotel Travel Mitra.',
    alternates: { canonical: canonicalUrl },
  };
}

export default function HotelDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
