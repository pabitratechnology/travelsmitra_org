'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Loader2,
  MapPin,
  Sparkles,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { catalogService } from '@/services/catalog.service';
import { HotelCard } from '@/components/HotelCard';
import { cn } from '@/lib/utils';

const HOTEL_TABS = [
  { id: 'all', label: 'Featured Stays' },
  { id: 'BEACH_RESORT', label: 'Beach Resorts' },
  { id: 'LUXURY_HOTEL', label: 'Luxury Hotels' },
  { id: 'wedding', label: 'Wedding Ready' },
];

export function FeaturedPropertiesSection() {
  const [activeTab, setActiveTab] = useState('all');

  const { data, isLoading } = useQuery({
    queryKey: ['home-featured-hotels', activeTab],
    queryFn: () =>
      catalogService.getHotels({
        category: activeTab === 'BEACH_RESORT' || activeTab === 'LUXURY_HOTEL' ? activeTab : undefined,
        weddingOnly: activeTab === 'wedding' ? true : undefined,
        sort: 'featured',
        limit: 3,
      }),
  });

  const hotels = data?.data || [];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {HOTEL_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'px-4 py-2 text-xs font-semibold uppercase tracking-widest rounded-sm border transition-all duration-200',
                  active
                    ? 'bg-forest text-white border-forest shadow-sm'
                    : 'bg-white text-charcoal border-ivory-deep hover:border-gold hover:text-forest',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <Link
          href="/hotels"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-forest hover:text-gold-dark transition-colors"
        >
          Browse Full Portfolio <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {isLoading ? (
        <div className="py-16 flex items-center justify-center gap-2 text-muted text-sm">
          <Loader2 className="h-5 w-5 animate-spin text-forest" />
          Curating properties...
        </div>
      ) : hotels.length > 0 ? (
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {hotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </motion.div>
      ) : (
        <div className="bg-white border border-ivory-deep rounded-sm p-10 text-center text-sm text-muted">
          No properties match this collection right now.{' '}
          <Link href="/hotels" className="text-forest font-semibold underline">
            Explore all hotels
          </Link>
          .
        </div>
      )}
    </div>
  );
}

const WEDDING_STYLES = [
  {
    id: 'beach',
    label: 'Beachfront Weddings',
    region: 'Puri · Gopalpur · Goa',
    guests: '100 – 650 Guests',
    image: '/images/wedding-beach.jpg',
    headline: 'Sunset pheras framed by the Bay of Bengal & Arabian Sea.',
    description:
      'Reserve private coastal lawns, ocean-facing guest wings, and curated open-air mandap setups with effortless multi-day hospitality.',
    highlights: [
      'Private oceanfront ceremony lawns & cocktail decks',
      'Negotiated group room blocks for visiting families',
      'Coastal decor, lighting & vetted culinary teams',
      'Dedicated on-site Hotel Travel Mitra coordination desk',
    ],
  },
  {
    id: 'palace',
    label: 'Palace & Heritage',
    region: 'Udaipur · Jaipur · Konark',
    guests: '150 – 800 Guests',
    image: '/images/dest-konark.jpg',
    headline: 'Timeless courtyards designed for royal multi-day celebrations.',
    description:
      'Host regal sangeet evenings, heritage processions, and formal receptions across storied properties with full guest logistics.',
    highlights: [
      'Courtyard & grand ballroom buyouts available',
      'Curated royal hospitality & VIP suite allocation',
      'Trusted photographers, florists & entertainment partners',
      'Custom itinerary management across 2 to 4 wedding days',
    ],
  },
  {
    id: 'garden',
    label: 'Garden & Lagoon',
    region: 'Chilika · Konark · Bhubaneswar',
    guests: '60 – 450 Guests',
    image: '/images/dest-chilika.jpg',
    headline: 'Serene waterfront lawns and lush sanctuaries for intimate vows.',
    description:
      'Ideal for couples seeking quiet luxury close to nature — pairing tranquil lagoon vistas with warm regional hospitality.',
    highlights: [
      'Manicured lakeside & tropical garden venues',
      'Boutique villa & cottage clusters for close family',
      'Flexible catering & eco-luxury floral styling',
      'Transparent itemized package & vendor quotations',
    ],
  },
];

export function WeddingExperienceShowcase() {
  const [selectedId, setSelectedId] = useState('beach');
  const active = WEDDING_STYLES.find((s) => s.id === selectedId) || WEDDING_STYLES[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
      {/* Selector Column */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          {WEDDING_STYLES.map((style) => {
            const isSelected = style.id === selectedId;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => setSelectedId(style.id)}
                className={cn(
                  'w-full text-left p-5 rounded-sm border transition-all duration-200',
                  isSelected
                    ? 'bg-forest text-white border-forest shadow-luxury'
                    : 'bg-ivory text-charcoal border-ivory-deep hover:border-gold',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      'font-serif text-2xl font-medium',
                      isSelected ? 'text-white' : 'text-forest',
                    )}
                  >
                    {style.label}
                  </span>
                  <ArrowRight
                    className={cn(
                      'h-4 w-4 transition-transform',
                      isSelected ? 'text-gold translate-x-1' : 'text-muted',
                    )}
                  />
                </div>
                <p
                  className={cn(
                    'mt-1.5 text-xs uppercase tracking-widest',
                    isSelected ? 'text-gold/90' : 'text-muted',
                  )}
                >
                  {style.region}
                </p>
              </button>
            );
          })}
        </div>

        <Link href="/weddings" className="btn-gold w-full py-3.5 mt-2">
          <Sparkles className="h-4 w-4" />
          Plan Your Destination Wedding
        </Link>
      </div>

      {/* Editorial Detail Panel with Full-Bleed Background Image */}
      <div className="lg:col-span-7 bg-forest-dark text-white rounded-xl border border-gold/30 p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden min-h-[380px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={active.image}
          alt={active.label}
          className="absolute inset-0 h-full w-full object-cover transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/95 via-forest-dark/75 to-forest-dark/45 pointer-events-none" />
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="relative space-y-6"
          >
            <div className="flex flex-wrap items-center gap-4 text-xs uppercase tracking-[0.2em] text-gold">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {active.region}
              </span>
              <span className="h-3 w-px bg-gold/40" />
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" /> {active.guests}
              </span>
            </div>

            <h3 className="font-serif text-3xl sm:text-4xl font-medium leading-[1.15]">
              {active.headline}
            </h3>

            <p className="text-sm sm:text-base text-ivory/95 leading-relaxed max-w-2xl">
              {active.description}
            </p>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {active.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-ivory/90">
                  <CheckCircle2 className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>

        <div className="relative mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs text-ivory/90">
            Tailored venue shortlists prepared within 24 hours of enquiry.
          </span>
          <Link
            href="/vendors"
            className="text-xs font-semibold uppercase tracking-widest text-gold hover:underline inline-flex items-center gap-1"
          >
            Meet Planners &amp; Vendors <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

const HOME_FAQS = [
  {
    q: 'How does the enquiry-led booking process work?',
    a: 'Select your destination or property and submit an enquiry. Our hospitality desk verifies real-time availability directly with the hotel, negotiates the best applicable rate, and sends a clear quotation. Bookings are confirmed only after your approval and verified payment.',
  },
  {
    q: 'Can Hotel Travel Mitra manage room blocks for destination weddings & groups?',
    a: 'Yes. We specialize in multi-room wedding blocks, corporate offsites, and family gatherings across Puri, Bhubaneswar, Konark, Chilika, Goa, and Udaipur — coordinating both venue space and guest accommodation.',
  },
  {
    q: 'Are any payments charged when I submit an enquiry?',
    a: 'No. Submitting a hotel, wedding, or banquet enquiry is completely free and carries no obligation until you review and approve the written quotation.',
  },
  {
    q: 'How can hotels, resorts, and wedding vendors join Hotel Travel Mitra?',
    a: 'Use the Partner Registration portal to submit your business details and verify your email with a 6-digit OTP. Once approved by our administration team, you gain full access to the partner dashboard.',
  },
];

export function HomeFaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {HOME_FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className={cn(
              'bg-white border rounded-sm transition-colors',
              isOpen ? 'border-gold' : 'border-ivory-deep',
            )}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left"
              aria-expanded={isOpen}
            >
              <span className="font-serif text-xl sm:text-2xl text-forest font-medium">
                {item.q}
              </span>
              <ChevronDown
                className={cn(
                  'h-5 w-5 text-gold-dark shrink-0 transition-transform duration-200',
                  isOpen && 'rotate-180',
                )}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="overflow-hidden"
                >
                  <p className="px-6 pb-5 text-sm text-charcoal leading-relaxed border-t border-ivory-deep/50 pt-4">
                    {item.a}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
