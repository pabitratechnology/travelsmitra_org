import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllSeoPages } from '@/lib/seo-pages';

export const metadata: Metadata = {
  title: 'HTML Sitemap | All Destinations, Hotels & Wedding Guides — Hotel Travel Mitra',
  description:
    'Complete directory of Hotel Travel Mitra hotel booking pages, Odisha destinations, Bhubaneswar & Puri stays, destination wedding venues, and travel guides.',
};

export default function HtmlSitemapPage() {
  const all = getAllSeoPages();
  const grouped = all.reduce<Record<string, typeof all>>((acc, p) => {
    if (!acc[p.categoryGroup]) acc[p.categoryGroup] = [];
    acc[p.categoryGroup].push(p);
    return acc;
  }, {});

  const corePages = [
    { href: '/', label: 'Home' },
    { href: '/hotels', label: 'Hotels & Resorts Directory' },
    { href: '/weddings', label: 'Destination Weddings' },
    { href: '/banquets', label: 'Banquets & Event Venues' },
    { href: '/vendors', label: 'Wedding Planners & Vendors' },
    { href: '/partner-register', label: 'Hotel Partner Registration' },
    { href: '/about', label: 'About Hotel Travel Mitra' },
    { href: '/contact', label: 'Contact Concierge Desk' },
    { href: '/faq', label: 'Frequently Asked Questions' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms & Conditions' },
    { href: '/cancellation-policy', label: 'Cancellation & Refund Policy' },
    { href: '/sitemap.xml', label: 'XML Sitemap (Search Engines)' },
  ];

  return (
    <div className="bg-ivory py-14 lg:py-20">
      <div className="container-luxury space-y-12">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-dark mb-2">
            Site Directory
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-forest">
            Hotel Travel Mitra HTML Sitemap
          </h1>
          <p className="mt-3 text-sm sm:text-base text-muted">
            Browse all <strong>{all.length + corePages.length}</strong> indexed hotel booking, Odisha destination, Bhubaneswar, Puri, and destination wedding landing pages.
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

        {Object.entries(grouped).map(([group, items], idx) => (
          <details
            key={group}
            open={idx < 3}
            className="group bg-white border border-ivory-deep rounded-xl p-6 sm:p-8 shadow-sm"
          >
            <summary className="cursor-pointer list-none flex items-center justify-between gap-3">
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-forest">{group}</h2>
              <span className="inline-flex items-center gap-2 shrink-0">
                <span className="badge-gold">{items.length} pages</span>
                <span className="text-gold-dark font-bold text-lg leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </span>
            </summary>
            <div className="mt-5 pt-4 border-t border-ivory-deep grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {items.map((item) => (
                <Link
                  key={item.slug}
                  href={`/explore/${item.slug}`}
                  className="text-sm text-charcoal capitalize hover:text-gold-dark hover:underline"
                >
                  {item.keyword}
                </Link>
              ))}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
