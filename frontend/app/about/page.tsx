import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Building2,
  CalendarCheck,
  CalendarHeart,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileCheck2,
  Globe2,
  Handshake,
  Hotel,
  Lock,
  Mail,
  MapPin,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  Users,
  Clock,
} from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { HeritageDivider, Reveal } from '@/components/MotionPrimitives';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';

export const metadata: Metadata = {
  title: 'About Hotel Travel Mitra | Luxury Hotel Booking & Destination Wedding Concierge',
  description:
    'Learn about Hotel Travel Mitra — an Odisha-rooted, pan-India hospitality concierge specializing in verified hotel bookings, beachfront resorts, banquet halls, and destination weddings.',
  alternates: { canonical: `${siteUrl}/about` },
  openGraph: {
    title: 'About Hotel Travel Mitra | Hospitality Rooted in Trust',
    description:
      'Enquiry-led hotel reservations, destination wedding venues, banquet halls, and partner onboarding across Odisha and India.',
    url: `${siteUrl}/about`,
    type: 'website',
  },
};

const ABOUT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'About Hotel Travel Mitra',
  url: `${siteUrl}/about`,
  description:
    'Hotel Travel Mitra is an Odisha-rooted, pan-India hospitality concierge for verified hotel bookings, resorts, banquet halls, and destination weddings.',
  mainEntity: {
    '@type': 'Organization',
    name: 'Hotel Travel Mitra',
    url: siteUrl,
    email: 'concierge@hoteltravelmitra.com',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Bhubaneswar',
      addressRegion: 'Odisha',
      addressCountry: 'IN',
    },
    areaServed: ['Odisha', 'Puri', 'Bhubaneswar', 'Konark', 'Chilika', 'Gopalpur', 'Goa', 'India'],
  },
};

const SNAPSHOT_STATS = [
  { value: '290+', label: 'Listed Properties', sub: 'Hotels, resorts & stays across Odisha' },
  { value: '27+', label: 'Destination Regions', sub: 'Coastal, heritage, lagoon & hill hubs' },
  { value: '100%', label: 'Verified Checks', sub: 'Zero false availability promises' },
  { value: '4', label: 'Core Verticals', sub: 'Stays, weddings, banquets & partner tech' },
];

const CORE_PILLARS = [
  {
    icon: Hotel,
    title: 'Curated Hotel & Resort Stays',
    desc: 'From 5-star luxury hotels and business suites in Bhubaneswar to sea-view resorts in Puri and quiet lagoon stays in Chilika, we match every traveler with verified properties across budget, family, and luxury tiers.',
    href: '/hotels',
    cta: 'Browse Hotels',
  },
  {
    icon: CalendarHeart,
    title: 'Destination Weddings & Room Blocks',
    desc: 'We simplify complex wedding logistics by securing multi-room guest blocks, oceanfront mandaps, lawn buyouts, and venue shortlists across Puri, Konark, Chilika, Goa, and Udaipur under one concierge desk.',
    href: '/weddings',
    cta: 'Explore Weddings',
  },
  {
    icon: PartyPopper,
    title: 'Banquet Halls & Corporate Events',
    desc: 'Whether hosting a grand reception, leadership offsite, or conference, we coordinate pillarless ballrooms, seating capacities, AV facilities, and GST-ready corporate invoicing.',
    href: '/banquets',
    cta: 'View Banquets',
  },
  {
    icon: Handshake,
    title: 'Partner & Vendor Ecosystem',
    desc: 'Hotels, resorts, wedding planners, decorators, caterers, and photographers get OTP-verified onboarding, dedicated management dashboards, photo galleries, and transparent enquiry tracking.',
    href: '/partner-register',
    cta: 'List Your Property',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    icon: ClipboardList,
    title: 'Submit Your Enquiry',
    desc: 'Share destination, dates, room count, or wedding guest size — with zero upfront booking fee.',
  },
  {
    step: '02',
    icon: ShieldCheck,
    title: 'Direct Property Verification',
    desc: 'Our concierge desk verifies live room inventory, banquet slots, and applicable terms directly with the hotel.',
  },
  {
    step: '03',
    icon: FileCheck2,
    title: 'Clear Written Quotation',
    desc: 'Receive a structured quotation with negotiated tariffs, GST breakdown, inclusions, and cancellation policy.',
  },
  {
    step: '04',
    icon: CalendarCheck,
    title: 'Confirmed Reservation',
    desc: 'Bookings are marked confirmed only after your approval, payment verification, and written hotel confirmation.',
  },
];

const STAKEHOLDERS = [
  {
    icon: Users,
    title: 'Travelers & Families',
    points: [
      'Honest room-availability verification before payment',
      'Curated stays across Puri, Bhubaneswar, Konark & Chilika',
      'Mitra Rewards member hub to track enquiries & trips',
      'Dedicated human support for changes and special requests',
    ],
    href: '/hotels',
    cta: 'Explore Stays',
  },
  {
    icon: Sparkles,
    title: 'Wedding Hosts & Corporates',
    points: [
      'Multi-room group block negotiation for wedding families',
      'End-to-end venue, banquet, catering & vendor coordination',
      'Single point of contact for multi-day itineraries',
      'Clear GST-compliant quotations for corporate teams',
    ],
    href: '/weddings',
    cta: 'Plan an Event',
  },
  {
    icon: Building2,
    title: 'Hotel Partners & Vendors',
    points: [
      'Email OTP-verified registration & admin approval workflow',
      'Dedicated Partner Portal to manage properties & rooms',
      'High-resolution photo upload & facility management',
      'Transparent enquiry, booking & commission ledger',
    ],
    href: '/partner-register',
    cta: 'Become a Partner',
  },
];

const REGIONS = [
  { name: 'Puri', tag: 'Beach Resorts & Weddings', image: '/images/dest-puri.jpg', href: '/hotels?destination=puri' },
  { name: 'Bhubaneswar', tag: 'Luxury Hotels & Banquets', image: '/images/dest-bhubaneswar.jpg', href: '/hotels?destination=bhubaneswar' },
  { name: 'Konark', tag: 'Heritage & Coastal Retreats', image: '/images/dest-konark.jpg', href: '/hotels?destination=konark' },
  { name: 'Chilika', tag: 'Lagoon & Nature Sanctuaries', image: '/images/dest-chilika.jpg', href: '/hotels?destination=chilika' },
  { name: 'Goa', tag: 'Destination Wedding Hub', image: '/images/dest-goa.jpg', href: '/hotels?destination=goa' },
];

const COMMITMENTS = [
  {
    icon: ShieldCheck,
    title: 'Verified Availability Only',
    desc: 'We never display fake availability or falsely mark a room confirmed without direct hotel sign-off.',
  },
  {
    icon: FileCheck2,
    title: 'Transparent Tariffs & Policies',
    desc: 'Every quotation clearly states room rates, taxes, extra-guest charges, and cancellation terms upfront.',
  },
  {
    icon: Lock,
    title: 'Secure Account Architecture',
    desc: 'Password hashing, hashed email OTP verification, role-based dashboards, and strict privacy controls.',
  },
  {
    icon: Award,
    title: 'Human Concierge Accountability',
    desc: 'Real hospitality specialists in Odisha coordinate complex requests, late check-ins, and event timelines.',
  },
  {
    icon: Compass,
    title: 'Local Roots, National Vision',
    desc: 'Deep on-ground knowledge of Odisha’s hospitality landscape with architecture built for pan-India growth.',
  },
  {
    icon: Globe2,
    title: 'Built for Modern Discovery',
    desc: 'Structured destination guides covering coastal, heritage, temple, wildlife, and business corridors.',
  },
];

export default function AboutPage() {
  return (
    <div className="bg-[#FAF8F3]">
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ABOUT_SCHEMA) }}
      />

      {/* 1. HERO */}
      <section className="relative bg-forest-dark text-white py-20 lg:py-28 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/dest-konark.jpg"
          alt="Heritage sandstone resort courtyard representing Odisha hospitality"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest-dark/88 via-forest-dark/75 to-forest-dark/92" />
        <div className="container-luxury relative max-w-4xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-forest-dark/85 border border-gold/60 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-white mb-5">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            About Hotel Travel Mitra
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] text-white">
            Hospitality rooted in trust, curated for modern journeys &amp; celebrations.
          </h1>
          <p className="mt-5 text-sm sm:text-base lg:text-lg text-ivory/90 max-w-2xl leading-relaxed">
            Hotel Travel Mitra is an Odisha-first, pan-India hospitality concierge uniting verified hotel reservations, beachfront resorts, grand banquet halls, and bespoke destination weddings under one transparent platform.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/hotels" className="btn-gold px-6 py-3 text-xs uppercase tracking-widest">
              Explore Properties <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white hover:border-gold hover:bg-white/15 transition-all"
            >
              Talk to Concierge
            </Link>
          </div>
        </div>
      </section>

      {/* 2. SNAPSHOT METRICS STRIP */}
      <section className="container-luxury -mt-10 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {SNAPSHOT_STATS.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-white border border-ivory-deep p-5 sm:p-6 shadow-card"
            >
              <p className="font-serif text-3xl sm:text-4xl font-bold text-forest">{stat.value}</p>
              <p className="text-xs sm:text-sm font-bold text-gold-dark mt-1">{stat.label}</p>
              <p className="text-[11px] sm:text-xs text-muted mt-0.5 leading-snug">{stat.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. OUR STORY & MISSION */}
      <Reveal>
        <section className="container-luxury py-16 lg:py-22 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-dark">
              Our Story &amp; Philosophy
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest leading-tight">
              Why we built an enquiry-led hospitality platform.
            </h2>
            <p className="text-sm sm:text-base text-charcoal leading-relaxed">
              Modern travelers, families, and wedding hosts deserve more than anonymous algorithms and uncertain inventory. Too often, instant-booking portals show unverified room counts, surprise taxes at checkout, or fail when groups and celebrations need tailored coordination.
            </p>
            <p className="text-sm sm:text-base text-charcoal leading-relaxed">
              <strong>Hotel Travel Mitra</strong> was created in Bhubaneswar &amp; Puri to bridge that gap. We combine clean modern digital discovery with a disciplined <strong>human-verified confirmation model</strong> — checking directly with partnered hotels, negotiating applicable group rates, and issuing clear written quotations before any reservation is confirmed.
            </p>
            <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="rounded-lg bg-white border border-ivory-deep p-4">
                <p className="font-bold text-forest mb-1">Our Mission</p>
                <p className="text-muted leading-relaxed">
                  Deliver transparent, stress-free stays and celebration bookings backed by verified partner relationships.
                </p>
              </div>
              <div className="rounded-lg bg-white border border-ivory-deep p-4">
                <p className="font-bold text-forest mb-1">Our Vision</p>
                <p className="text-muted leading-relaxed">
                  Become India’s most trusted regional-to-national concierge platform for hospitality and destination weddings.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden shadow-luxury border border-ivory-deep">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/luxury-suite.jpg"
                alt="Curated luxury suite at a Hotel Travel Mitra partner property"
                className="w-full h-[380px] sm:h-[440px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-white/95 p-4 sm:p-5 border border-gold/30 shadow-md">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-gold-dark">
                  The Hotel Travel Mitra Promise
                </p>
                <p className="text-sm font-semibold text-forest mt-1">
                  Every room enquiry, wedding venue shortlist, and banquet quotation is verified directly with the property before confirmation.
                </p>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 4. FOUR CORE PILLARS */}
      <section className="bg-white border-y border-ivory-deep py-16 lg:py-20">
        <Reveal>
          <div className="container-luxury">
            <div className="max-w-3xl mb-10">
              <SectionHeading
                eyebrow="What We Do"
                title="Four hospitality verticals, one unified platform."
                description="Built for leisure guests, wedding families, corporate teams, and partnered property owners."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CORE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="group rounded-2xl border border-ivory-deep bg-[#FAF8F3] p-6 sm:p-8 hover:border-gold hover:shadow-luxury transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      <span className="h-12 w-12 rounded-xl bg-forest text-amber-300 flex items-center justify-center mb-5 shadow-sm">
                        <Icon className="h-6 w-6" />
                      </span>
                      <h3 className="font-serif text-2xl font-semibold text-forest">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-charcoal leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                    <div className="mt-6">
                      <Link
                        href={pillar.href}
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-dark hover:text-forest transition-colors"
                      >
                        {pillar.cta} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 5. ENQUIRY-TO-CONFIRMATION PROCESS */}
      <Reveal>
        <section className="container-luxury py-16 lg:py-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-dark mb-2">
              How We Work
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest">
              A disciplined 4-step confirmation workflow
            </h2>
            <HeritageDivider className="mt-4" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-xl bg-white border border-ivory-deep p-6 hover:border-gold transition-colors shadow-sm"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="h-11 w-11 rounded-lg bg-forest text-amber-300 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-serif text-3xl font-bold text-gold/50">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-forest">{item.title}</h3>
                  <p className="mt-2 text-xs sm:text-sm text-muted leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* 6. WHO WE SERVE */}
      <section className="bg-forest-dark text-white py-16 lg:py-20">
        <Reveal>
          <div className="container-luxury">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300 mb-2">
                Our Ecosystem
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-white">
                Built for every side of hospitality
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {STAKEHOLDERS.map((group) => {
                const Icon = group.icon;
                return (
                  <div
                    key={group.title}
                    className="rounded-2xl bg-white/5 border border-white/15 p-6 sm:p-7 flex flex-col justify-between hover:border-gold/60 transition-colors"
                  >
                    <div>
                      <span className="h-11 w-11 rounded-lg bg-gold text-white flex items-center justify-center mb-4">
                        <Icon className="h-5 w-5" />
                      </span>
                      <h3 className="font-serif text-2xl font-semibold text-white mb-4">
                        {group.title}
                      </h3>
                      <ul className="space-y-2.5 text-sm text-ivory/90">
                        {group.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2.5">
                            <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="mt-6 pt-5 border-t border-white/10">
                      <Link
                        href={group.href}
                        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300 hover:text-white transition-colors"
                      >
                        {group.cta} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 7. REGIONAL FOOTPRINT */}
      <Reveal>
        <section className="container-luxury py-16 lg:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-dark mb-1.5">
                Where We Operate
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest">
                Rooted in Odisha, expanding across India
              </h2>
            </div>
            <Link
              href="/sitemap-html"
              className="text-xs font-bold uppercase tracking-widest text-forest hover:text-gold-dark inline-flex items-center gap-1"
            >
              View 500+ Destination Guides <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {REGIONS.map((region) => (
              <Link
                key={region.name}
                href={region.href}
                className="group relative rounded-xl overflow-hidden h-56 shadow-card hover:shadow-luxury transition-all"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={region.image}
                  alt={region.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-serif text-2xl font-semibold text-white">{region.name}</p>
                  <p className="text-[11px] font-medium text-amber-300 mt-0.5">{region.tag}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 8. CORE COMMITMENTS */}
      <section className="bg-white border-y border-ivory-deep py-16 lg:py-20">
        <Reveal>
          <div className="container-luxury">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-dark mb-1.5">
                Our Standards
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-forest">
                Principles that guide every reservation
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {COMMITMENTS.map((c) => {
                const Icon = c.icon;
                return (
                  <div
                    key={c.title}
                    className="rounded-xl border border-ivory-deep bg-[#FAF8F3] p-6"
                  >
                    <Icon className="h-5 w-5 text-gold-dark mb-3" />
                    <h3 className="font-serif text-xl font-semibold text-forest">{c.title}</h3>
                    <p className="mt-1.5 text-sm text-muted leading-relaxed">{c.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 9. CONCIERGE OFFICE & CTA */}
      <Reveal>
        <section className="container-luxury py-16 lg:py-20">
          <div className="rounded-2xl bg-forest text-white p-8 sm:p-10 lg:p-12 shadow-luxury grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
                Connect With Hotel Travel Mitra
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold leading-tight">
                Planning a stay, celebration, or hotel partnership?
              </h2>
              <p className="text-sm sm:text-base text-ivory/90 max-w-xl leading-relaxed">
                Reach our concierge team for tailored hotel shortlists, destination wedding room blocks, or partner onboarding support.
              </p>
              <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs sm:text-sm text-ivory/90">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-amber-300" /> Bhubaneswar &amp; Puri, Odisha
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="h-4 w-4 text-amber-300" /> concierge@hoteltravelmitra.com
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-amber-300" /> 9:00 AM – 8:30 PM IST
                </span>
              </div>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <Link href="/contact" className="btn-gold px-6 py-3 text-xs uppercase tracking-widest">
                Send an Enquiry <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/partner-register"
                className="inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-6 py-3 text-xs font-bold uppercase tracking-widest text-white hover:border-gold transition-colors"
              >
                Partner With Us
              </Link>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
