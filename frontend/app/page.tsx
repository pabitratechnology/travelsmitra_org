import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarCheck,
  CalendarHeart,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  Hotel,
  Landmark,
  MapPin,
  Palmtree,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { AgodaStyleSearchBox } from '@/components/AgodaStyleSearchBox';
import { FloatingOrnament, HeritageDivider, Reveal } from '@/components/MotionPrimitives';
import { AnimatedHero } from '@/components/AnimatedHero';
import { MitraRewardsHomeStrip, QuickTripPlanner } from '@/components/BookingPortalSections';

const FeaturedPropertiesSection = dynamic(() =>
  import('@/components/HomeInteractiveSections').then((m) => m.FeaturedPropertiesSection),
);
const HomeFaqAccordion = dynamic(() =>
  import('@/components/HomeInteractiveSections').then((m) => m.HomeFaqAccordion),
);
const WeddingExperienceShowcase = dynamic(() =>
  import('@/components/HomeInteractiveSections').then((m) => m.WeddingExperienceShowcase),
);
const GuestReviewsSection = dynamic(() =>
  import('@/components/GuestReviewsSection').then((m) => m.GuestReviewsSection),
);
const PopularIndiaHotelsDirectory = dynamic(() =>
  import('@/components/BookingPortalSections').then((m) => m.PopularIndiaHotelsDirectory),
);
const MobileAppPromoSection = dynamic(() =>
  import('@/components/HomeShowcaseSections').then((m) => m.MobileAppPromoSection),
);
const WeddingPlaybookSection = dynamic(() =>
  import('@/components/HomeShowcaseSections').then((m) => m.WeddingPlaybookSection),
);
const InteractiveIndiaOdishaMap = dynamic(
  () => import('@/components/InteractiveIndiaOdishaMap').then((m) => m.InteractiveIndiaOdishaMap),
  { ssr: false },
);

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

const HOME_STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'TravelAgency',
      name: 'Hotel Travel Mitra',
      url: siteUrl,
      logo: `${siteUrl}/images/logo-travel-mitra.jpg`,
      description:
        'Odisha-first, pan-India hospitality concierge for luxury hotel bookings, beachfront resorts, banquet halls, and destination weddings.',
      areaServed: ['Odisha', 'Puri', 'Bhubaneswar', 'Konark', 'Chilika', 'Gopalpur', 'Goa', 'India'],
      email: 'hoteltravelmitra@gmail.com',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Bhubaneswar',
        addressRegion: 'Odisha',
        addressCountry: 'IN',
      },
    },
    {
      '@type': 'WebSite',
      name: 'Hotel Travel Mitra',
      url: siteUrl,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/hotels?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How does the enquiry-led hotel booking process work on Hotel Travel Mitra?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Guests submit an enquiry with zero upfront charge. Hotel Travel Mitra verifies live room availability directly with the partnered hotel, negotiates applicable tariffs, shares a written quotation, and confirms bookings only after approval and payment.',
          },
        },
        {
          '@type': 'Question',
          name: 'Which destinations does Hotel Travel Mitra cover for hotels and destination weddings?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Hotel Travel Mitra specializes in Odisha — including Puri, Bhubaneswar, Konark, Chilika, and Gopalpur — and supports destination weddings and luxury stays across India including Goa and Udaipur.',
          },
        },
        {
          '@type': 'Question',
          name: 'Can Hotel Travel Mitra arrange room blocks for destination weddings and corporate events?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'Yes. Hotel Travel Mitra negotiates multi-room wedding blocks, corporate conference halls, banquet venues, catering, decoration, and vendor coordination under one concierge desk.',
          },
        },
      ],
    },
  ],
};

const TOP_DESTINATIONS = [
  { name: 'Puri', state: 'Odisha', subtitle: 'Beachfront Resorts', slug: 'puri', image: '/images/dest-puri.jpg' },
  { name: 'Bhubaneswar', state: 'Odisha', subtitle: 'Luxury Hotels & Banquets', slug: 'bhubaneswar', image: '/images/dest-bhubaneswar.jpg' },
  { name: 'Konark', state: 'Odisha', subtitle: 'Heritage Retreats', slug: 'konark', image: '/images/dest-konark.jpg' },
  { name: 'Chilika', state: 'Odisha', subtitle: 'Lagoon Villas', slug: 'chilika', image: '/images/dest-chilika.jpg' },
  { name: 'Gopalpur', state: 'Odisha', subtitle: 'Seaside Escapes', slug: 'gopalpur', image: '/images/hero-resort.jpg' },
  { name: 'Goa', state: 'India', subtitle: 'Beach Wedding Hub', slug: 'goa', image: '/images/dest-goa.jpg' },
];

const PROPERTY_TYPES = [
  { label: 'Luxury Hotels', count: '5-Star & Executive', icon: Hotel, href: '/hotels?category=LUXURY_HOTEL', image: '/images/dest-bhubaneswar.jpg' },
  { label: 'Beach Resorts', count: 'Puri, Gopalpur & Goa', icon: Palmtree, href: '/hotels?category=BEACH_RESORT', image: '/images/dest-puri.jpg' },
  { label: 'Heritage Stays', count: 'Palace & Boutique', icon: Landmark, href: '/hotels?category=HERITAGE_HOTEL', image: '/images/dest-konark.jpg' },
  { label: 'Wedding Resorts', count: 'Full Buyout Ready', icon: Sparkles, href: '/weddings', image: '/images/wedding-beach.jpg' },
  { label: 'Banquet Halls', count: 'Receptions & Summits', icon: PartyPopper, href: '/banquets', image: '/images/banquet-hall.jpg' },
  { label: 'Luxury Suites', count: 'Spacious Family Stays', icon: Users, href: '/hotels?category=FAMILY_HOTEL', image: '/images/luxury-suite.jpg' },
];

const PROMO_CARDS = [
  {
    badge: 'GROUP RATES',
    title: 'Wedding Room Blocks',
    description: 'Negotiated multi-room rates and flexible hold options for wedding families & guests.',
    href: '/weddings',
    cta: 'Request Block Quote',
    image: '/images/wedding-beach.jpg',
  },
  {
    badge: 'EVENTS & SUMMITS',
    title: 'Grand Banquet Halls',
    description: 'Pillarless ballrooms, corporate conference suites, and GST-ready group invoicing.',
    href: '/banquets',
    cta: 'Explore Banquets',
    image: '/images/banquet-hall.jpg',
  },
  {
    badge: 'VERIFIED STAYS',
    title: 'Curated Luxury Suites',
    description: 'Direct property verification before confirmation — zero overbooking surprises.',
    href: '/hotels',
    cta: 'Browse Hotels',
    image: '/images/luxury-suite.jpg',
  },
];

const CONCIERGE_STEPS = [
  { step: '01', icon: ClipboardList, title: 'Submit Enquiry', desc: 'Pick dates, guests & destination — free of charge.' },
  { step: '02', icon: ShieldCheck, title: 'Live Check', desc: 'We verify real availability with the hotel directly.' },
  { step: '03', icon: FileCheck2, title: 'Written Quote', desc: 'Clear negotiated tariff, GST & cancellation terms.' },
  { step: '04', icon: CalendarCheck, title: 'Confirmed Stay', desc: 'Official booking confirmation upon your approval.' },
];

const JOURNAL_GUIDES = [
  {
    category: 'Coastal Guide',
    title: 'Planning a sunrise beach wedding in Puri & Konark',
    excerpt: 'Seasonality, oceanfront lawns, guest room-block tips, and temple-city travel logistics.',
    image: '/images/dest-puri.jpg',
    href: '/weddings',
  },
  {
    category: 'Hidden Gems',
    title: 'Quiet luxury by Chilika: lagoon stays for families',
    excerpt: 'Why Asia’s largest coastal lagoon is emerging as Odisha’s finest weekend sanctuary.',
    image: '/images/dest-chilika.jpg',
    href: '/hotels?destination=chilika',
  },
  {
    category: 'Events',
    title: 'Choosing the ideal banquet hall in Bhubaneswar',
    excerpt: 'Seating layouts, bridal suites, pre-function foyers, and catering checklists for grand receptions.',
    image: '/images/banquet-hall.jpg',
    href: '/banquets',
  },
];

export default function HomePage() {
  return (
    <div className="bg-ivory overflow-x-hidden">
      {/* SEO / GEO / AEO Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(HOME_STRUCTURED_DATA) }}
      />
      {/* 1. CINEMATIC ANIMATED HERO + OVERLAPPING TABBED SEARCH */}
      <AnimatedHero />

      {/* Overlapping Search Box */}
      <section className="container-luxury -mt-20 relative z-20">
        <AgodaStyleSearchBox />
      </section>

      {/* 2. TOP DESTINATIONS PHOTO ROW */}
      <Reveal>
        <section className="container-luxury pt-16 pb-12">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark mb-1">
                Curated Geography
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                Top destinations in Odisha &amp; beyond
              </h2>
            </div>
            <Link
              href="/hotels"
              className="hidden sm:inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-forest hover:text-gold-dark transition-colors"
            >
              See all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {TOP_DESTINATIONS.map((dest) => (
              <Link
                key={dest.slug}
                href={`/hotels?destination=${dest.slug}`}
                className="group rounded-xl overflow-hidden bg-white border border-ivory-deep shadow-card hover:shadow-luxury hover:-translate-y-1 transition-all duration-300"
              >
                <div className="relative h-32 overflow-hidden bg-forest">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dest.image}
                    alt={`${dest.name}, ${dest.state}`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3">
                    <span className="block text-[9px] uppercase tracking-widest text-gold font-semibold">
                      {dest.state}
                    </span>
                    <span className="font-serif text-xl text-white font-medium leading-tight">
                      {dest.name}
                    </span>
                  </div>
                </div>
                <div className="px-3 py-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-medium text-charcoal truncate">
                    {dest.subtitle}
                  </span>
                  <MapPin className="h-3.5 w-3.5 text-gold-dark shrink-0 ml-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 2.5. QUICK & EASY TRIP PLANNER (BY VIBE) */}
      <Reveal delay={0.04}>
        <section className="container-luxury py-10">
          <div className="mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark mb-1">
              Explore by Vibe
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
              Quick &amp; easy trip planner
            </h2>
            <p className="text-sm text-muted mt-1">
              Pick a vibe and explore the top destinations across Odisha &amp; India.
            </p>
          </div>
          <QuickTripPlanner />
        </section>
      </Reveal>

      {/* 2.75. REAL INTERACTIVE INDIA & 30-DISTRICT ODISHA SVG MAP */}
      <InteractiveIndiaOdishaMap />

      {/* 3. CONCIERGE OFFERS PHOTO BANNER ROW */}
      <Reveal delay={0.05}>
        <section className="container-luxury py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PROMO_CARDS.map((card) => (
              <div
                key={card.title}
                className="group relative rounded-xl overflow-hidden min-h-[240px] border border-gold/25 flex flex-col justify-end shadow-card hover:shadow-luxury transition-all duration-300"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image}
                  alt={card.title}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/95 via-forest-dark/60 to-black/20" />
                <div className="relative p-6">
                  <span className="inline-block rounded-sm bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white mb-2.5">
                    {card.badge}
                  </span>
                  <h3 className="font-serif text-2xl font-medium text-white">{card.title}</h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-ivory leading-relaxed">
                    {card.description}
                  </p>
                  <Link
                    href={card.href}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-gold hover:underline"
                  >
                    {card.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 4. FEATURED PROPERTIES (LIVE FROM SQLITE API WITH TABS) */}
      <Reveal>
        <section className="container-luxury py-14">
          <div className="mb-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark mb-1">
              Handpicked Stays
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
              Featured homes &amp; hotels recommended for you
            </h2>
            <p className="text-sm text-muted mt-1">
              Live properties from our catalog. Filter by style and submit an enquiry for verified pricing.
            </p>
          </div>
          <FeaturedPropertiesSection />
        </section>
      </Reveal>

      {/* 4.5. MITRA REWARDS STRIP */}
      <Reveal>
        <section className="container-luxury pb-14">
          <MitraRewardsHomeStrip />
        </section>
      </Reveal>

      {/* 5. BROWSE BY PROPERTY TYPE */}
      <section className="bg-white border-y border-ivory-deep py-14 pattern-heritage">
        <Reveal>
          <div className="container-luxury">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest mb-2">
              Explore more accommodation &amp; venue types
            </h2>
            <p className="text-sm text-muted mb-7">
              Find the exact property style for your getaway, family trip, or celebration.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {PROPERTY_TYPES.map((type) => {
                const Icon = type.icon;
                return (
                  <Link
                    key={type.label}
                    href={type.href}
                    className="group rounded-xl overflow-hidden border border-ivory-deep bg-white hover:border-gold hover:shadow-card transition-all duration-300 hover:-translate-y-0.5"
                  >
                    <div className="relative h-24 overflow-hidden bg-forest">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={type.image}
                        alt={type.label}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-black/20" />
                      <span className="absolute top-2 left-2 h-8 w-8 rounded-lg bg-white/95 text-gold-dark flex items-center justify-center shadow-sm">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="p-3.5">
                      <p className="text-sm font-semibold text-forest">{type.label}</p>
                      <p className="text-[11px] text-muted mt-0.5">{type.count}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 6. INTERACTIVE DESTINATION WEDDINGS */}
      <Reveal>
        <section className="container-luxury py-16">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark mb-1.5 inline-flex items-center gap-1.5">
                <CalendarHeart className="h-3.5 w-3.5" /> Hotel Travel Mitra Celebrations
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-forest">
                Destination weddings, thoughtfully curated
              </h2>
            </div>
            <Link
              href="/weddings"
              className="text-xs font-semibold uppercase tracking-widest text-forest hover:text-gold-dark inline-flex items-center gap-1"
            >
              Explore Wedding Venues <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <WeddingExperienceShowcase />
        </section>
      </Reveal>

      {/* 7. HOW BOOKING WORKS */}
      <section id="how-it-works" className="bg-white border-y border-ivory-deep py-16 scroll-mt-24">
        <Reveal>
          <div className="container-luxury">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark mb-2">
                <Award className="h-4 w-4" /> Booking Confidence
              </div>
              <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-forest">
                How Hotel Travel Mitra confirms your stay
              </h2>
              <HeritageDivider className="mt-4" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CONCIERGE_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-xl border border-ivory-deep bg-ivory p-6 hover:border-gold transition-colors"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className="h-11 w-11 rounded-lg bg-forest text-gold flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-serif text-3xl font-semibold text-gold/70">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-forest">{item.title}</h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-muted leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 8. EDITORIAL TRAVEL & WEDDING JOURNAL */}
      <Reveal>
        <section className="container-luxury py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark mb-1.5 inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5" /> Travel Journal &amp; Guides
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-forest">
                Insights for thoughtful travelers &amp; hosts
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {JOURNAL_GUIDES.map((guide) => (
              <Link
                key={guide.title}
                href={guide.href}
                className="group bg-white border border-ivory-deep rounded-xl overflow-hidden shadow-card hover:shadow-luxury hover:border-gold/50 transition-all duration-300"
              >
                <div className="relative h-48 overflow-hidden bg-forest">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={guide.image}
                    alt={guide.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 rounded-md bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-white">
                    {guide.category}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="font-serif text-2xl text-forest group-hover:text-gold-dark transition-colors leading-snug">
                    {guide.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-muted leading-relaxed">{guide.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-widest text-forest group-hover:text-gold-dark">
                    Read Guide <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 8.5. LIVE GUEST REVIEWS (DB-BACKED) */}
      <section className="bg-white border-y border-ivory-deep py-16">
        <Reveal>
          <div className="container-luxury">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark mb-1.5">
                Guest Voices
              </p>
              <h2 className="font-serif text-2xl sm:text-4xl font-semibold text-forest">
                Reviews &amp; shared experiences
              </h2>
            </div>
            <GuestReviewsSection />
          </div>
        </Reveal>
      </section>

      {/* 8.7. AEO / GEO QUICK TRAVEL ANSWERS */}
      <Reveal>
        <section className="container-luxury pt-16 max-w-6xl">
          <div className="rounded-xl bg-white border border-ivory-deep p-7 sm:p-9 shadow-card">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-dark mb-2">
              Quick Travel Answers
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest mb-6">
              Planning stays &amp; weddings in Odisha with Hotel Travel Mitra
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <h3 className="font-semibold text-forest mb-1.5">Where should I stay in Puri?</h3>
                <p className="text-muted leading-relaxed">
                  Choose beachfront resorts along New Marine Drive for Golden Beach access, sunset wedding lawns, and quick drives to Jagannath Temple.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-forest mb-1.5">Best season for Odisha beach weddings?</h3>
                <p className="text-muted leading-relaxed">
                  October through March offers pleasant coastal breezes, clear skies, and ideal sunset temperatures for outdoor pheras and receptions.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-forest mb-1.5">Are bookings confirmed instantly?</h3>
                <p className="text-muted leading-relaxed">
                  No — Hotel Travel Mitra verifies real-time room inventory directly with each hotel and confirms your reservation in writing after approval.
                </p>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 8.8. BROWSE BY BUDGET, LANDMARKS, 27+ ODISHA DESTINATIONS & SEASONAL KEYWORDS */}
      <Reveal>
        <section className="container-luxury pt-14 space-y-8 max-w-6xl">
          {/* Browse by Budget & Style */}
          <div className="rounded-xl bg-white border border-ivory-deep p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold-dark">
                  Tailored Budgets &amp; Amenities
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-forest mt-0.5">
                  Browse hotels by budget &amp; stay style
                </h2>
              </div>
              <Link href="/sitemap-html" className="text-xs font-bold text-gold-dark hover:underline">
                View all 670+ pages →
              </Link>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {[
                { label: 'Hotels Under ₹1000', slug: 'hotels-under-1000' },
                { label: 'Hotels Under ₹1500', slug: 'hotels-under-1500' },
                { label: 'Hotels Under ₹2000', slug: 'hotels-under-2000' },
                { label: 'Hotels Under ₹3000', slug: 'hotels-under-3000' },
                { label: 'Hotels Under ₹5000', slug: 'hotels-under-5000' },
                { label: 'Luxury Hotels Under ₹10000', slug: 'luxury-hotels-under-10000' },
                { label: 'Hotels With Swimming Pool', slug: 'hotels-with-swimming-pool' },
                { label: 'Hotels With Free Breakfast', slug: 'hotels-with-free-breakfast' },
                { label: 'Hotels With Private Beach', slug: 'hotels-with-private-beach' },
                { label: 'Couple Friendly Hotels', slug: 'couple-friendly-hotels' },
                { label: 'Boutique Hotels in Odisha', slug: 'boutique-hotels-in-odisha' },
                { label: 'Family Friendly Resorts', slug: 'family-friendly-resorts' },
                { label: 'Hotels With Banquet Hall', slug: 'hotels-with-banquet-hall' },
                { label: 'Pet Friendly Hotels', slug: 'pet-friendly-hotels' },
                { label: 'Spa & Wellness Retreats', slug: 'wellness-retreats' },
              ].map((item) => (
                <Link
                  key={item.slug}
                  href={`/explore/${item.slug}`}
                  className="rounded-lg border border-ivory-deep bg-ivory px-3.5 py-2 text-xs font-semibold text-forest hover:border-gold hover:bg-white hover:text-gold-dark transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Bhubaneswar & Puri Landmark Quick Links */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl bg-white border border-ivory-deep p-6 shadow-sm">
              <h3 className="font-serif text-xl font-bold text-forest mb-4">
                Popular Searches in Bhubaneswar
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: '5 Star Hotels in Bhubaneswar', slug: '5-star-hotels-in-bhubaneswar' },
                  { label: '4 Star Hotels in Bhubaneswar', slug: '4-star-hotels-in-bhubaneswar' },
                  { label: '3 Star Hotels in Bhubaneswar', slug: '3-star-hotels-in-bhubaneswar' },
                  { label: 'Hotels in Jaydev Vihar', slug: 'hotels-in-jaydev-vihar-bhubaneswar' },
                  { label: 'Hotels in Patia', slug: 'hotels-in-patia-bhubaneswar' },
                  { label: 'Hotels Near KIIT University', slug: 'hotels-near-kiit-university-bhubaneswar' },
                  { label: 'Hotels Near Airport', slug: 'hotels-near-bhubaneswar-airport' },
                  { label: 'Hotels Near Railway Station', slug: 'hotels-near-bhubaneswar-railway-station' },
                  { label: 'Hotels Near Lingaraj Temple', slug: 'hotels-near-lingaraj-temple' },
                  { label: 'Hotels Near AIIMS', slug: 'hotels-near-aiims-bhubaneswar' },
                  { label: 'Hotels Near Infocity', slug: 'hotels-near-infocity-bhubaneswar' },
                  { label: 'Hotels With Banquet Hall', slug: 'hotels-with-banquet-facilities-bhubaneswar' },
                ].map((l) => (
                  <Link key={l.slug} href={`/explore/${l.slug}`} className="text-charcoal hover:text-gold-dark hover:underline py-0.5">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-white border border-ivory-deep p-6 shadow-sm">
              <h3 className="font-serif text-xl font-bold text-forest mb-4">
                Popular Searches in Puri, Konark &amp; Chilika
              </h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { label: 'Luxury Hotels in Puri', slug: 'luxury-hotels-in-puri' },
                  { label: 'Beach Resorts in Puri', slug: 'beach-resorts-in-puri' },
                  { label: 'Sea View Hotels in Puri', slug: 'sea-view-hotels-in-puri' },
                  { label: 'Hotels Near Jagannath Temple', slug: 'hotels-near-jagannath-temple' },
                  { label: 'Private Beach Resorts Puri', slug: 'private-beach-resorts-puri' },
                  { label: 'Rath Yatra Hotels in Puri', slug: 'rath-yatra-hotels-in-puri' },
                  { label: 'Hotels in Konark', slug: 'hotels-in-konark' },
                  { label: 'Hotels Near Sun Temple', slug: 'hotels-near-konark-sun-temple' },
                  { label: 'Resorts Near Chilika Lake', slug: 'resorts-near-chilika-lake' },
                  { label: 'Lake View Resorts in Odisha', slug: 'lake-view-resorts-in-odisha' },
                  { label: 'Resorts in Daringbadi', slug: 'resorts-in-daringbadi' },
                  { label: 'Beach Resorts in Gopalpur', slug: 'beach-resorts-in-gopalpur' },
                ].map((l) => (
                  <Link key={l.slug} href={`/explore/${l.slug}`} className="text-charcoal hover:text-gold-dark hover:underline py-0.5">
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Explore 27+ Odisha Destinations & Wedding Guides */}
          <div className="rounded-xl bg-white border border-ivory-deep p-6 sm:p-8 shadow-sm">
            <h3 className="font-serif text-xl font-bold text-forest mb-2">
              Explore 27+ destinations across Odisha &amp; India
            </h3>
            <p className="text-xs text-muted mb-5">
              Dedicated city guides, best hotels, resorts, and destination wedding venues in every region.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-2.5 text-xs">
              {[
                'Cuttack', 'Sambalpur', 'Rourkela', 'Berhampur', 'Baripada', 'Balasore',
                'Chandipur', 'Talasari', 'Pipili', 'Astaranga', 'Gopalpur', 'Taptapani',
                'Koraput', 'Jeypore', 'Rayagada', 'Phulbani', 'Bhitarkanika', 'Paradip',
                'Satkosia', 'Debrigarh', 'Hirakud', 'Chandragiri', 'Lalitgiri', 'Udayagiri',
                'Ratnagiri', 'Dhauli', 'Nandankanan',
              ].map((city) => (
                <Link
                  key={city}
                  href={`/explore/best-hotels-in-${city.toLowerCase()}`}
                  className="rounded-md bg-ivory border border-ivory-deep px-3 py-2 text-center font-semibold text-forest hover:border-gold hover:text-gold-dark transition-colors"
                >
                  {city}
                </Link>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-ivory-deep flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2 text-xs">
                {[
                  { label: 'Destination Weddings in Odisha', slug: 'destination-wedding-venues-in-odisha' },
                  { label: 'Beach Weddings in Puri', slug: 'beach-wedding-venues-in-puri' },
                  { label: 'Luxury Weddings in Goa', slug: 'luxury-wedding-venues-in-goa' },
                  { label: 'Golden Triangle Odisha Itinerary', slug: 'golden-triangle-odisha-travel-itinerary' },
                  { label: '3 Day Odisha Itinerary', slug: '3-day-odisha-trip-itinerary' },
                ].map((tag) => (
                  <Link key={tag.slug} href={`/explore/${tag.slug}`} className="badge-gold hover:bg-gold hover:text-white transition-colors">
                    {tag.label}
                  </Link>
                ))}
              </div>
              <Link href="/sitemap-html" className="text-xs font-bold text-forest hover:text-gold-dark hover:underline">
                Full HTML Sitemap →
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 9. FAQ */}
      <Reveal>
        <section className="container-luxury pb-20 max-w-4xl">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest text-center mb-3">
            Frequently asked questions
          </h2>
          <HeritageDivider className="mb-8" />
          <HomeFaqAccordion />
        </section>
      </Reveal>

      {/* 9.25. EDITORIAL PLAYBOOK & MOBILE APP PROMO */}
      <WeddingPlaybookSection />
      <MobileAppPromoSection />

      {/* 9.5. POPULAR WITH TRAVELERS FROM INDIA & DIRECTORY STRIP */}
      <section className="bg-white border-t border-ivory-deep py-14">
        <Reveal>
          <div className="container-luxury">
            <PopularIndiaHotelsDirectory />
          </div>
        </Reveal>
      </section>

      {/* 10. PARTNER REGISTRATION CTA */}
      <section className="relative bg-forest text-white py-16 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/dest-bhubaneswar.jpg"
          alt="Luxury hotel courtyard at dusk"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="hidden lg:block absolute -left-24 -bottom-24 w-[360px] h-[360px]">
          <FloatingOrnament />
        </div>
        <div className="container-luxury relative flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold mb-2">
              Hotel &amp; Venue Partners
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium leading-tight">
              List your hotel, resort, or banquet hall on Hotel Travel Mitra.
            </h2>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-ivory">
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-gold" /> OTP-Verified Onboarding</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-gold" /> Dedicated Partner Portal</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-gold" /> Commission Ledger</span>
            </div>
          </div>
          <Link href="/partner-register" className="btn-gold rounded-lg px-8 py-3.5 shrink-0">
            <Building2 className="h-4 w-4" /> Register Property
          </Link>
        </div>
      </section>
    </div>
  );
}
