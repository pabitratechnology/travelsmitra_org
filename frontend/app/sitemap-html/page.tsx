import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllSeoPages } from '@/lib/seo-pages';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';
const apiBase =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:4000/api/v1';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'HTML Sitemap | All Destinations, Hotels & Wedding Guides — Hotel Travel Mitra',
  description:
    'Complete directory of Hotel Travel Mitra hotel booking pages, Pan-India & Odisha destinations, Bhubaneswar & Puri stays, destination wedding venues, and travel guides.',
  alternates: { canonical: `${siteUrl}/sitemap-html` },
};

async function fetchLiveHotels(): Promise<Array<{ name: string; slug: string; city: string; state: string }>> {
  const rows: Array<{ name: string; slug: string; city: string; state: string }> = [];
  try {
    for (let page = 1; page <= 4; page++) {
      const res = await fetch(`${apiBase}/hotels?page=${page}&limit=100`, {
        next: { revalidate: 3600 },
      });
      if (!res.ok) break;
      const json = (await res.json()) as {
        data?: Array<{ name?: string; slug?: string; city?: string; state?: string }>;
        meta?: { totalPages?: number };
      };
      const items = json?.data || [];
      if (items.length === 0) break;
      for (const h of items) {
        if (h.name && h.slug) {
          rows.push({
            name: h.name,
            slug: h.slug,
            city: h.city || 'India',
            state: h.state || 'India',
          });
        }
      }
      if (page >= (json?.meta?.totalPages ?? 1)) break;
    }
  } catch {
    // Graceful fallback if API is unavailable during build
  }
  return rows;
}

export default async function HtmlSitemapPage() {
  const all = getAllSeoPages();
  const liveHotels = await fetchLiveHotels();

  const grouped = all.reduce<Record<string, typeof all>>((acc, p) => {
    if (!acc[p.categoryGroup]) acc[p.categoryGroup] = [];
    acc[p.categoryGroup].push(p);
    return acc;
  }, {});

  const corePages = [
    { href: '/', label: 'Home — Hotel Travel Mitra' },
    { href: '/hotels', label: 'Hotels & Resorts Directory (Pan-India & Odisha)' },
    { href: '/weddings', label: 'Destination Weddings & Wedding Resorts' },
    { href: '/banquets', label: 'Banquet Halls & Corporate MICE Venues' },
    { href: '/vendors', label: 'Wedding Planners, Decorators & Vendors' },
    { href: '/partner-register', label: 'List Your Property (Partner Onboarding)' },
    { href: '/about', label: 'About Hotel Travel Mitra' },
    { href: '/contact', label: 'Contact Concierge & Support Desk' },
    { href: '/faq', label: 'Frequently Asked Questions (FAQ)' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms & Conditions' },
    { href: '/cancellation-policy', label: 'Cancellation & Refund Policy' },
    { href: '/sitemap.xml', label: 'XML Sitemap (Google & Bing)' },
    { href: '/llms.txt', label: 'LLMs.txt (AI & Answer Engines AEO/GEO)' },
  ];

  const alternativeSearchLinks = [
    { href: '/hotels?search=Puri', label: 'Puri Beach Resorts & Hotels Near Jagannath Temple' },
    { href: '/hotels?search=Bhubaneswar', label: '5-Star & Business Hotels in Bhubaneswar' },
    { href: '/hotels?search=Konark', label: 'Konark Heritage Resorts & Marine Drive Stays' },
    { href: '/hotels?search=Chilika', label: 'Chilika Lake & Satapada Lagoon Resorts' },
    { href: '/hotels?search=Gopalpur', label: 'Gopalpur-on-Sea Beach Hotels & Resorts' },
    { href: '/hotels?search=Goa', label: 'Goa Beach Wedding Resorts & Luxury Villas' },
    { href: '/hotels?search=Udaipur', label: 'Udaipur Palace Wedding Hotels & Heritage Stays' },
    { href: '/hotels?category=LUXURY_HOTEL', label: '5-Star Luxury Hotels Across India' },
    { href: '/hotels?category=BEACH_RESORT', label: 'Private Beachfront Resorts in India' },
    { href: '/hotels?category=HERITAGE_HOTEL', label: 'Heritage Boutique Hotels & Palaces' },
  ];

  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="container-luxury space-y-12">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-dark mb-2">
            Complete Site Directory &amp; Internal Interlinking
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-forest">
            Hotel Travel Mitra HTML Sitemap
          </h1>
          <p className="mt-3 text-sm sm:text-base text-muted">
            Browse all <strong>{all.length + corePages.length + liveHotels.length}</strong> indexed hotel booking pages,{' '}
            <strong>{liveHotels.length}</strong> live properties across India &amp; Odisha, and{' '}
            <strong>{all.length}</strong> short-tail &amp; long-tail destination &amp; wedding guides.
          </p>
        </div>

        <section className="bg-white border border-ivory-deep rounded-xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-serif text-2xl font-bold text-forest mb-5">Core Platform Pages</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {corePages.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="text-sm font-medium text-forest hover:text-gold-dark hover:underline"
              >
                {p.label}
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-white border border-ivory-deep rounded-xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-serif text-2xl font-bold text-forest mb-5">
            Popular Alternative Searches &amp; Category Hubs
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {alternativeSearchLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-forest hover:text-gold-dark hover:underline"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        {liveHotels.length > 0 && (
          <details open className="group bg-white border border-ivory-deep rounded-xl p-6 sm:p-8 shadow-sm">
            <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-bold text-forest">
                All Verified Hotels &amp; Resorts ({liveHotels.length})
              </h2>
              <span className="text-xs font-bold uppercase tracking-wider text-gold-dark">
                Toggle List
              </span>
            </summary>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5">
              {liveHotels.map((h) => (
                <Link
                  key={h.slug}
                  href={`/hotels/${h.slug}`}
                  className="text-sm text-charcoal hover:text-gold-dark hover:underline"
                >
                  {h.name} — {h.city}, {h.state}
                </Link>
              ))}
            </div>
          </details>
        )}

        {Object.entries(grouped).map(([group, items], idx) => (
          <details
            key={group}
            open={idx < 3}
            className="group bg-white border border-ivory-deep rounded-xl p-6 sm:p-8 shadow-sm"
          >
            <summary className="cursor-pointer list-none flex items-center justify-between gap-4">
              <h2 className="font-serif text-2xl font-bold text-forest">
                {group} ({items.length})
              </h2>
              <span className="text-xs font-bold uppercase tracking-wider text-gold-dark">
                Toggle List
              </span>
            </summary>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5">
              {items.map((p) => (
                <Link
                  key={p.slug}
                  href={`/explore/${p.slug}`}
                  className="text-sm text-charcoal hover:text-gold-dark hover:underline"
                >
                  {p.keyword}
                </Link>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
