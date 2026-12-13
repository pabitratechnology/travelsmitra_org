'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Landmark,
  MapPin,
  Palmtree,
  Sparkles,
  Trees,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const VIBES = [
  {
    id: 'beach',
    label: 'Beach & Coastal',
    icon: Palmtree,
    places: [
      { name: 'Puri', meta: 'Golden Beach · Marine Drive', slug: 'beach-resorts-in-puri', img: '/images/dest-puri.jpg' },
      { name: 'Gopalpur', meta: 'Quiet Bay of Bengal shores', slug: 'beach-resorts-in-gopalpur', img: '/images/hero-resort.jpg' },
      { name: 'Chandipur', meta: 'Unique receding sea beach', slug: 'best-hotels-in-chandipur', img: '/images/dest-puri.jpg' },
      { name: 'Goa', meta: 'Private beach resorts & stays', slug: 'destination-wedding-venues-in-goa', img: '/images/dest-goa.jpg' },
    ],
  },
  {
    id: 'heritage',
    label: 'Heritage & Temples',
    icon: Landmark,
    places: [
      { name: 'Bhubaneswar', meta: 'Temple City · 5-Star Stays', slug: 'best-hotels-in-bhubaneswar', img: '/images/dest-bhubaneswar.jpg' },
      { name: 'Konark', meta: 'Sun Temple · Marine Drive', slug: 'hotels-near-konark-sun-temple', img: '/images/dest-konark.jpg' },
      { name: 'Dhauli', meta: 'Peace Pagoda & heritage', slug: 'best-hotels-in-dhauli', img: '/images/dest-konark.jpg' },
      { name: 'Lalitgiri', meta: 'Buddhist diamond triangle', slug: 'best-hotels-in-lalitgiri', img: '/images/dest-bhubaneswar.jpg' },
    ],
  },
  {
    id: 'nature',
    label: 'Nature & Lagoon',
    icon: Trees,
    places: [
      { name: 'Chilika Lake', meta: 'Asia’s largest coastal lagoon', slug: 'resorts-near-chilika-lake', img: '/images/dest-chilika.jpg' },
      { name: 'Daringbadi', meta: 'Odisha’s scenic hill station', slug: 'resorts-in-daringbadi', img: '/images/dest-chilika.jpg' },
      { name: 'Similipal', meta: 'Forest lodges & wildlife', slug: 'resorts-near-similipal', img: '/images/hero-resort.jpg' },
      { name: 'Bhitarkanika', meta: 'Mangroves & eco retreats', slug: 'best-hotels-in-bhitarkanika', img: '/images/dest-chilika.jpg' },
    ],
  },
  {
    id: 'weddings',
    label: 'Weddings & Events',
    icon: Sparkles,
    places: [
      { name: 'Puri Beach Weddings', meta: 'Sunset oceanfront mandaps', slug: 'beach-wedding-venues-in-puri', img: '/images/wedding-beach.jpg' },
      { name: 'Bhubaneswar Banquets', meta: 'Grand pillarless ballrooms', slug: 'banquet-halls-in-bhubaneswar', img: '/images/banquet-hall.jpg' },
      { name: 'Chilika Lakefront', meta: 'Intimate waterside vows', slug: 'lakefront-wedding-venues-in-chilika', img: '/images/dest-chilika.jpg' },
      { name: 'Udaipur Palaces', meta: 'Royal heritage celebrations', slug: 'palace-wedding-venues-in-udaipur', img: '/images/dest-konark.jpg' },
    ],
  },
  {
    id: 'business',
    label: 'Business & Work',
    icon: Briefcase,
    places: [
      { name: 'Jaydev Vihar', meta: 'Bhubaneswar corporate hub', slug: 'hotels-in-jaydev-vihar-bhubaneswar', img: '/images/dest-bhubaneswar.jpg' },
      { name: 'Patia & Infocity', meta: 'Near IT parks & KIIT', slug: 'hotels-in-patia-bhubaneswar', img: '/images/luxury-suite.jpg' },
      { name: 'Near Airport', meta: 'Quick business transit stays', slug: 'hotels-near-bhubaneswar-airport', img: '/images/dest-bhubaneswar.jpg' },
      { name: 'Convention Halls', meta: 'Summits & boardroom blocks', slug: 'conference-accommodation-in-odisha', img: '/images/banquet-hall.jpg' },
    ],
  },
];

export function QuickTripPlanner() {
  const [activeId, setActiveId] = useState('beach');
  const active = VIBES.find((v) => v.id === activeId) || VIBES[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {VIBES.map((v) => {
          const Icon = v.icon;
          const isActive = v.id === activeId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setActiveId(v.id)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold border transition-all',
                isActive
                  ? 'bg-forest text-white border-forest shadow-sm'
                  : 'bg-white text-charcoal border-ivory-deep hover:border-gold',
              )}
            >
              <Icon className={cn('h-3.5 w-3.5', isActive ? 'text-amber-300' : 'text-gold-dark')} />
              {v.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {active.places.map((p) => (
          <Link
            key={p.slug}
            href={`/explore/${p.slug}`}
            className="group rounded-xl overflow-hidden bg-white border border-ivory-deep shadow-sm hover:shadow-luxury hover:border-gold transition-all"
          >
            <div className="relative h-36 overflow-hidden bg-forest">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.img}
                alt={p.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>
            <div className="p-4">
              <p className="font-serif text-lg font-bold text-forest group-hover:text-gold-dark flex items-center justify-between">
                <span>{p.name}</span>
                <MapPin className="h-3.5 w-3.5 text-gold-dark shrink-0" />
              </p>
              <p className="text-xs text-muted mt-0.5">{p.meta}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function MitraRewardsHomeStrip() {
  return (
    <div className="rounded-2xl bg-forest-dark text-white p-6 sm:p-8 border border-gold/30 shadow-luxury grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
      <div className="lg:col-span-5 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white">
          <Award className="h-3.5 w-3.5" /> Mitra Rewards
        </span>
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
          Travel more, unlock priority stays
        </h2>
        <p className="text-sm text-ivory/95 leading-relaxed">
          Create a free account to track enquiries, unlock tiered member benefits, and receive tailored group &amp; wedding room-block terms.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link href="/signup" className="btn-gold py-2.5 px-5 text-xs uppercase tracking-wider">
            Join Free <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard/rewards"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/25 px-4 py-2.5 text-xs font-semibold text-white hover:border-gold"
          >
            Explore Tiers
          </Link>
        </div>
      </div>

      <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { level: 'Level 1', sub: 'Instant on signup', perk: 'Priority enquiry checks & direct hotel tariff quotes' },
          { level: 'Level 2', sub: 'After 5 bookings', perk: 'Early check-in & complimentary upgrade requests' },
          { level: 'Level 3', sub: 'After 12 bookings', perk: 'Dedicated senior concierge & wedding block priority' },
        ].map((t) => (
          <div key={t.level} className="rounded-xl bg-white/10 border border-white/15 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                {t.level}
              </span>
              <CheckCircle2 className="h-4 w-4 text-emerald-300" />
            </div>
            <p className="text-[11px] text-ivory/80 font-medium">{t.sub}</p>
            <p className="text-xs text-white leading-relaxed">{t.perk}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const POPULAR_INDIA_CITIES = [
  { label: 'Puri hotels', q: 'Puri' },
  { label: 'Bhubaneswar hotels', q: 'Bhubaneswar' },
  { label: 'Ooty hotels', q: 'Ooty' },
  { label: 'Hyderabad hotels', q: 'Hyderabad' },
  { label: 'Jaipur hotels', q: 'Jaipur' },
  { label: 'Cochin hotels', q: 'Cochin' },
  { label: 'Munnar hotels', q: 'Munnar' },
  { label: 'Mumbai hotels', q: 'Mumbai' },
  { label: 'Bangalore hotels', q: 'Bangalore' },
  { label: 'Udaipur hotels', q: 'Udaipur' },
  { label: 'Varanasi hotels', q: 'Varanasi' },
  { label: 'Srinagar hotels', q: 'Srinagar' },
  { label: 'Rishikesh hotels', q: 'Rishikesh' },
  { label: 'Hampi hotels', q: 'Hampi' },
  { label: 'Pondicherry hotels', q: 'Pondicherry' },
  { label: 'Varkala hotels', q: 'Varkala' },
  { label: 'Alleppey hotels', q: 'Alleppey' },
  { label: 'Shimla hotels', q: 'Shimla' },
  { label: 'Nainital hotels', q: 'Nainital' },
  { label: 'Mangalore hotels', q: 'Mangalore' },
  { label: 'Lonavala hotels', q: 'Lonavala' },
  { label: 'Ahmedabad hotels', q: 'Ahmedabad' },
  { label: 'Ayodhya hotels', q: 'Ayodhya' },
  { label: 'Kolkata hotels', q: 'Kolkata' },
  { label: 'Alibaug hotels', q: 'Alibaug' },
  { label: 'Tiruvannamalai hotels', q: 'Tiruvannamalai' },
  { label: 'Tirupati hotels', q: 'Tirupati' },
  { label: 'Trivandrum hotels', q: 'Trivandrum' },
  { label: 'Lansdowne hotels', q: 'Lansdowne' },
  { label: 'Gurgaon hotels', q: 'Gurgaon' },
  { label: 'Agra hotels', q: 'Agra' },
  { label: 'Gangtok hotels', q: 'Gangtok' },
  { label: 'Jaisalmer hotels', q: 'Jaisalmer' },
  { label: 'Baga hotels', q: 'Baga' },
  { label: 'Mussoorie hotels', q: 'Mussoorie' },
  { label: 'Sakleshpur hotels', q: 'Sakleshpur' },
  { label: 'Chennai hotels', q: 'Chennai' },
  { label: 'Thekkady hotels', q: 'Thekkady' },
  { label: 'Pune hotels', q: 'Pune' },
  { label: 'Udupi hotels', q: 'Udupi' },
  { label: 'Mysore hotels', q: 'Mysore' },
  { label: 'Gokarna hotels', q: 'Gokarna' },
  { label: 'Mayapur hotels', q: 'Mayapur' },
  { label: 'Pushkar hotels', q: 'Pushkar' },
  { label: 'Matheran hotels', q: 'Matheran' },
  { label: 'Lucknow hotels', q: 'Lucknow' },
  { label: 'Vrindavan hotels', q: 'Vrindavan' },
  { label: 'Manali hotels', q: 'Manali' },
  { label: 'Madikeri hotels', q: 'Madikeri' },
  { label: 'Kodaikanal hotels', q: 'Kodaikanal' },
  { label: 'Madurai hotels', q: 'Madurai' },
  { label: 'Vijayawada hotels', q: 'Vijayawada' },
  { label: 'New Delhi hotels', q: 'New Delhi' },
  { label: 'Shikrapur hotels', q: 'Shikrapur' },
  { label: 'Ujjain hotels', q: 'Ujjain' },
  { label: 'Coimbatore hotels', q: 'Coimbatore' },
  { label: 'Daman hotels', q: 'Daman' },
  { label: 'Kannur hotels', q: 'Kannur' },
  { label: 'Anjuna hotels', q: 'Anjuna' },
  { label: 'Chikmagalur hotels', q: 'Chikmagalur' },
  { label: 'Vagamon hotels', q: 'Vagamon' },
];

const QUICK_DIRECTORY_LINKS = [
  { label: 'Regions', href: '/sitemap-html' },
  { label: 'Cities', href: '/sitemap-html' },
  { label: 'Districts', href: '/explore/best-hotels-in-bhubaneswar' },
  { label: 'Airports', href: '/explore/hotels-near-bhubaneswar-airport' },
  { label: 'Hotels', href: '/hotels' },
  { label: 'Places of interest', href: '/explore/best-places-to-visit-in-odisha' },
  { label: 'Vacation Homes', href: '/hotels?category=FAMILY_HOTEL' },
  { label: 'Apartments', href: '/hotels?category=BUSINESS_HOTEL' },
  { label: 'Resorts', href: '/hotels?category=BEACH_RESORT' },
  { label: 'Villas', href: '/hotels?category=LUXURY_HOTEL' },
  { label: 'Heritage Stays', href: '/hotels?category=HERITAGE_HOTEL' },
  { label: 'Banquet Halls', href: '/banquets' },
  { label: 'Wedding Venues', href: '/weddings' },
  { label: 'Event Vendors', href: '/vendors' },
  { label: 'All destinations', href: '/sitemap-html' },
  { label: 'Travel tips', href: '/explore/odisha-travel-guide' },
  { label: 'Discover', href: '/hotels' },
];

export function PopularIndiaHotelsDirectory() {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest mb-1.5">
          Popular with travelers from India
        </h2>
        <p className="text-xs sm:text-sm text-muted">
          Explore domestic stays across Odisha and popular Indian travel destinations.
        </p>
      </div>

      {/* Responsive 5-column Booking-style city hotel links grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-6 gap-y-2.5">
        {POPULAR_INDIA_CITIES.map((city) => (
          <Link
            key={city.label}
            href={`/hotels?search=${encodeURIComponent(city.q)}`}
            className="text-xs sm:text-[13px] font-medium text-charcoal hover:text-gold-dark hover:underline transition-colors py-0.5 truncate"
          >
            {city.label}
          </Link>
        ))}
      </div>

      {/* Compact inline directory strip */}
      <div className="pt-6 border-t border-ivory-deep flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] sm:text-xs text-muted">
        {QUICK_DIRECTORY_LINKS.map((item, idx) => (
          <span key={item.label} className="inline-flex items-center gap-3">
            <Link
              href={item.href}
              className="hover:text-forest hover:underline transition-colors font-medium text-charcoal/90"
            >
              {item.label}
            </Link>
            {idx < QUICK_DIRECTORY_LINKS.length - 1 && (
              <span className="text-ivory-deep select-none" aria-hidden="true">·</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
