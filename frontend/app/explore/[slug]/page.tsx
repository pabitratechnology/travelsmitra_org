import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Compass,
  HelpCircle,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { getAllSeoPages, getRelatedSeoPages, getSeoPageBySlug } from '@/lib/seo-pages';
import { buildSeoRichContent } from '@/lib/seo-content';
import { HotelCard } from '@/components/HotelCard';
import type { HotelSummary } from '@/types';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';
const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const page = getSeoPageBySlug(params.slug);
  if (!page) return { title: 'Hotel Travel Mitra' };

  const canonical = `${siteUrl}/explore/${page.slug}`;
  return {
    title: page.title,
    description: page.description,
    keywords: [
      page.keyword,
      page.cityFilter ? `${page.cityFilter} hotels` : 'Odisha hotels',
      'Hotel Travel Mitra',
      'hotel booking',
      'destination weddings',
      'verified hotel enquiry',
    ],
    alternates: { canonical },
    openGraph: {
      title: page.title,
      description: page.description,
      url: canonical,
      type: 'website',
      images: [{ url: `${siteUrl}${page.heroImage}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description: page.description,
    },
  };
}

async function fetchMatchingHotels(page: ReturnType<typeof getSeoPageBySlug>): Promise<HotelSummary[]> {
  if (!page) return [];
  try {
    const qs = new URLSearchParams();
    if (
      page.cityFilter === 'Bhubaneswar' ||
      page.cityFilter === 'Puri' ||
      page.cityFilter === 'Chilika' ||
      page.cityFilter === 'Konark'
    ) {
      qs.set('destination', page.cityFilter.toLowerCase());
    }
    if (page.hotelCategory) qs.set('category', page.hotelCategory);
    if (page.starRating) qs.set('starRating', String(page.starRating));
    if (page.weddingOnly) qs.set('weddingOnly', 'true');
    qs.set('limit', '9');
    qs.set('sort', 'featured');

    const res = await fetch(`${apiUrl}/hotels?${qs.toString()}`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    const json = await res.json();
    if (Array.isArray(json?.data) && json.data.length > 0) return json.data;

    // Fallback to featured hotels if strict filter returned 0
    const fallbackRes = await fetch(`${apiUrl}/hotels?limit=6&sort=featured`, {
      next: { revalidate: 300 },
    });
    if (!fallbackRes.ok) return [];
    const fallbackJson = await fallbackRes.json();
    return Array.isArray(fallbackJson?.data) ? fallbackJson.data : [];
  } catch {
    return [];
  }
}

export default async function SeoExplorePage({ params }: { params: { slug: string } }) {
  const page = getSeoPageBySlug(params.slug);
  if (!page) notFound();

  const [hotels, related] = [await fetchMatchingHotels(page), getRelatedSeoPages(page, 12)];
  const totalPages = getAllSeoPages().length;
  const content = buildSeoRichContent(page);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: page.title,
        description: page.description,
        url: `${siteUrl}/explore/${page.slug}`,
        about: page.keyword,
        publisher: {
          '@type': 'TravelAgency',
          name: 'Hotel Travel Mitra',
          url: siteUrl,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'Destinations & Guides', item: `${siteUrl}/sitemap-html` },
          { '@type': 'ListItem', position: 3, name: page.keyword, item: `${siteUrl}/explore/${page.slug}` },
        ],
      },
      ...(hotels.length > 0
        ? [
            {
              '@type': 'ItemList',
              name: `Recommended properties for ${page.keyword}`,
              itemListElement: hotels.map((h, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: h.name,
                url: `${siteUrl}/hotels/${h.slug}`,
              })),
            },
          ]
        : []),
      {
        '@type': 'FAQPage',
        mainEntity: content.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="bg-ivory">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero Banner */}
      <section className="relative bg-forest-dark text-white py-16 lg:py-22 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={page.heroImage}
          alt={page.keyword}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-dark/88 via-forest-dark/72 to-forest-dark/92" />
        <div className="container-luxury relative max-w-4xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-dark/85 border border-gold/60 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white mb-4">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            {page.categoryGroup}
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold capitalize text-white leading-tight">
            {page.keyword}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-ivory/95 max-w-2xl leading-relaxed">
            {page.intro}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-gold">
              Request Best Tariff Quote <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={page.weddingOnly ? '/weddings' : '/hotels'}
              className="inline-flex items-center gap-2 rounded-md border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:border-gold"
            >
              {page.weddingOnly ? 'Explore Wedding Venues' : 'Browse All Hotels'}
            </Link>
          </div>
        </div>
      </section>

      {/* AEO / Featured Snippet Quick Answer Box */}
      <section className="container-luxury -mt-8 relative z-10">
        <div className="rounded-xl bg-white border border-gold/40 shadow-card p-6 sm:p-7">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold-dark mb-1.5 flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5" /> Quick Answer
          </p>
          <p className="text-sm sm:text-base text-charcoal leading-relaxed font-medium">
            {content.directAnswer}
          </p>
        </div>
      </section>

      {/* Matched Properties */}
      <section className="container-luxury py-12 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark mb-1">
              Verified Listings
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest capitalize">
              Recommended properties for {page.keyword}
            </h2>
          </div>
          <Link
            href="/hotels"
            className="text-xs font-bold text-gold-dark hover:underline inline-flex items-center gap-1"
          >
            View Full Directory <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {hotels.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-ivory-deep rounded-xl p-10 text-center">
            <MapPin className="h-10 w-10 text-gold-dark mx-auto mb-3" />
            <h3 className="font-serif text-2xl font-bold text-forest">
              Enquiry-Based Property Sourcing
            </h3>
            <p className="text-sm text-muted mt-2 max-w-lg mx-auto">
              Submit your dates and guest count for <strong>{page.keyword}</strong> and our desk will verify availability and share negotiated quotes.
            </p>
            <Link href="/contact" className="btn-gold mt-5">
              Submit Free Enquiry
            </Link>
          </div>
        )}
      </section>

      {/* Original Editorial Guide & Planning Table (GEO / AI Overview Friendly) */}
      <section className="bg-white border-y border-ivory-deep py-14">
        <div className="container-luxury grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-dark">
              Complete Travel &amp; Booking Guide
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest capitalize">
              Everything to know about {page.keyword}
            </h2>
            {content.overviewParagraphs.map((para, i) => (
              <p key={i} className="text-sm sm:text-base text-charcoal leading-relaxed">
                {para}
              </p>
            ))}

            {/* Local Tip Callout */}
            <div className="rounded-xl bg-[#FAF8F3] border border-gold/30 p-5 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-gold-dark flex items-center gap-1.5">
                <CalendarCheck className="h-4 w-4" /> {content.seasonalTip.heading}
              </p>
              <p className="text-sm text-charcoal leading-relaxed">{content.seasonalTip.body}</p>
            </div>
          </div>

          {/* Structured Key Facts Table + Selection Checklist */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-ivory-deep bg-[#FAF8F3] p-5 sm:p-6">
              <h3 className="font-serif text-xl font-bold text-forest mb-4">
                At-a-Glance Planning Summary
              </h3>
              <dl className="divide-y divide-ivory-deep text-xs sm:text-sm">
                {content.planningRows.map((row) => (
                  <div key={row.label} className="py-2.5 flex flex-col gap-0.5">
                    <dt className="text-[11px] font-bold uppercase tracking-wider text-muted">
                      {row.label}
                    </dt>
                    <dd className="font-semibold text-forest">{row.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-xl border border-ivory-deep bg-white p-5 sm:p-6 shadow-sm">
              <h3 className="font-serif text-xl font-bold text-forest mb-3">
                Before You Confirm — Checklist
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-charcoal">
                {content.selectionChecklist.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Rich Intent-Specific FAQ (AEO / People Also Ask) */}
      <section className="container-luxury py-14 max-w-4xl space-y-6">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest flex items-center gap-2">
          <HelpCircle className="h-6 w-6 text-gold-dark shrink-0" />
          Frequently Asked Questions — <span className="capitalize">{page.keyword}</span>
        </h2>
        <div className="space-y-3">
          {content.faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-xl bg-white border border-ivory-deep overflow-hidden"
            >
              <summary className="cursor-pointer list-none px-5 py-4 font-bold text-sm text-forest flex items-center justify-between gap-4">
                <span>{faq.q}</span>
                <span className="text-gold-dark text-lg leading-none group-open:rotate-45 transition-transform">
                  +
                </span>
              </summary>
              <div className="px-5 pb-4 pt-2 border-t border-ivory-deep/60 text-xs sm:text-sm text-charcoal leading-relaxed">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Related SEO Discovery Links */}
      <section className="bg-white border-t border-ivory-deep py-14">
        <div className="container-luxury space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-serif text-2xl font-bold text-forest flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-gold-dark" /> People Also Search For — Related Stays &amp; Guides
            </h2>
            <Link href="/sitemap-html" className="text-xs font-bold text-gold-dark hover:underline">
              Browse all {totalPages.toLocaleString('en-IN')}+ pages →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/explore/${item.slug}`}
                className="rounded-md bg-[#FAF8F3] border border-ivory-deep px-3.5 py-2 text-xs font-medium text-charcoal capitalize hover:border-gold hover:text-gold-dark transition-colors"
              >
                {item.keyword}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
