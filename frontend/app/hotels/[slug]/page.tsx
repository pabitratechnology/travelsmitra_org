'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  BedDouble,
  Building2,
  CalendarHeart,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FileCheck2,
  HelpCircle,
  Loader2,
  MapPin,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import { catalogService } from '@/services/catalog.service';
import { CATEGORY_LABELS, cn, formatInr, hasNumericTariff } from '@/lib/utils';
import { HotelEnquiryForm } from '@/components/HotelEnquiryForm';
import { getFallbackHotelImage } from '@/components/HotelCard';
import { HotelGallerySection } from '@/components/HotelGallerySection';
import { HotelReviewsSection } from '@/components/HotelReviewsSection';

function getCityContextParagraph(city: string, state: string, category: string): string {
  const c = city.toLowerCase();
  const cat = (CATEGORY_LABELS[category] || 'hospitality property').toLowerCase();
  if (c.includes('puri')) {
    return `Located in Puri, ${state}, this ${cat} places guests close to Odisha’s iconic coastline, Marine Drive promenade, and the sacred Jagannath Temple corridor. Whether visiting for a family beach holiday, Rath Yatra pilgrimage, or an oceanfront destination wedding, Hotel Travel Mitra verifies live room availability, applicable seasonal tariffs, and group block terms directly with the property before confirmation.`;
  }
  if (c.includes('bhubaneswar')) {
    return `Situated in Bhubaneswar, ${state} — the Temple City and Eastern India’s growing business hub — this ${cat} serves corporate travelers, families, and event hosts alike. Enjoy convenient access to Biju Patnaik International Airport, major commercial districts, and heritage temples. Every reservation enquiry is checked directly with the hotel desk for transparent GST-compliant quotations.`;
  }
  if (c.includes('konark')) {
    return `Set in Konark, ${state}, renowned for the UNESCO-listed Sun Temple and Chandrabhaga Beach, this ${cat} is ideal for cultural escapes, weekend drives from Bhubaneswar, and quiet coastal retreats. Hotel Travel Mitra coordinates directly with the property to confirm room categories, check-in schedules, and group arrangements.`;
  }
  if (c.includes('chilika')) {
    return `Overlooking the tranquil region of Chilika, ${state} — Asia’s largest brackish coastal lagoon — this ${cat} offers an unhurried sanctuary for nature lovers, families, and intimate celebrations. Submit an enquiry to receive verified tariff options, boating/local guidance, and confirmed room availability.`;
  }
  if (c.includes('goa')) {
    return `Located in ${city}, Goa, this ${cat} is well-suited for coastal holidays, honeymoon escapes, and multi-day destination weddings. Hotel Travel Mitra negotiates multi-room wedding blocks, event lawn slots, and verified guest tariffs directly with the resort team.`;
  }
  return `Positioned in ${city}, ${state}, this ${cat} provides verified hospitality coordinated by the Hotel Travel Mitra concierge desk. Before any booking is confirmed, our team checks real-time room inventory, meal plans, and cancellation terms directly with the property so there are zero surprises at check-in.`;
}

function getIdealForTags(category: string, hasWedding: boolean, hasBanquet: boolean): string[] {
  const tags = new Set<string>(['Families', 'Leisure Travelers']);
  if (category === 'LUXURY_HOTEL' || category === 'LUXURY_RESORT') {
    tags.add('Luxury Stays');
    tags.add('Couples');
  }
  if (category === 'BEACH_RESORT') {
    tags.add('Beach Getaways');
    tags.add('Honeymooners');
  }
  if (category === 'BUSINESS_HOTEL') {
    tags.add('Corporate Travelers');
    tags.add('Long Stays');
  }
  if (category === 'HERITAGE_HOTEL') {
    tags.add('Heritage Explorers');
    tags.add('Couples');
  }
  if (category === 'FAMILY_HOTEL') {
    tags.add('Multi-Gen Groups');
  }
  if (hasWedding || category === 'WEDDING_RESORT') {
    tags.add('Destination Weddings');
    tags.add('Wedding Room Blocks');
  }
  if (hasBanquet) {
    tags.add('Events & Summits');
  }
  return Array.from(tags);
}

export default function HotelDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['hotel', slug],
    queryFn: () => catalogService.getHotelBySlug(slug),
    enabled: Boolean(slug),
  });

  const hotel = data?.data;

  // Gallery images: use uploaded photos + tasteful complementary fallbacks if fewer than 3
  const galleryImages: Array<{ url: string; alt: string }> = hotel
    ? (() => {
        const uploaded = (hotel.images || []).map((img) => ({
          url: img.url,
          alt: img.altText || hotel.name,
        }));
        const fallbacks = [
          { url: getFallbackHotelImage(hotel.city, hotel.category), alt: `${hotel.name} exterior view` },
          { url: '/images/luxury-suite.jpg', alt: `${hotel.name} suite interior` },
          {
            url: hotel.hasWeddingFacilities ? '/images/wedding-beach.jpg' : '/images/banquet-hall.jpg',
            alt: `${hotel.name} event and celebration space`,
          },
        ];
        if (uploaded.length >= 3) return uploaded;
        const used = new Set(uploaded.map((u) => u.url));
        const merged = [...uploaded];
        for (const fb of fallbacks) {
          if (merged.length >= 3) break;
          if (!used.has(fb.url)) {
            merged.push(fb);
            used.add(fb.url);
          }
        }
        return merged;
      })()
    : [];

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % galleryImages.length));
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i === null ? null : (i - 1 + galleryImages.length) % galleryImages.length));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightboxIdx, galleryImages.length]);

  if (isLoading) {
    return (
      <div className="container-luxury py-28 flex flex-col items-center gap-3 text-muted">
        <Loader2 className="h-8 w-8 animate-spin text-forest" />
        <p className="text-sm">Loading property details...</p>
      </div>
    );
  }

  if (isError || !hotel) {
    return (
      <div className="container-luxury py-24 text-center max-w-lg mx-auto">
        <h1 className="font-serif text-3xl text-forest">Property Not Found</h1>
        <p className="mt-2 text-sm text-muted">
          This listing may be pending approval, unavailable, or the backend API is offline.
        </p>
        <Link href="/hotels" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" /> Back to Hotels
        </Link>
      </div>
    );
  }

  const mapsQuery = encodeURIComponent(`${hotel.name}, ${hotel.address}, ${hotel.city}, ${hotel.state}, India`);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const idealFor = getIdealForTags(hotel.category, Boolean(hotel.hasWeddingFacilities), Boolean(hotel.hasBanquetFacilities));
  const checkIn = hotel.checkInTime || '2:00 PM';
  const checkOut = hotel.checkOutTime || '11:00 AM';

  const propertyFaqs = [
    {
      q: `What are the check-in and check-out times at ${hotel.name}?`,
      a: `Standard check-in is from ${checkIn} and check-out is until ${checkOut}. Early check-in or late check-out requests are subject to availability confirmed directly with the property.`,
    },
    {
      q: `Is availability at ${hotel.name} confirmed instantly online?`,
      a: `No. Hotel Travel Mitra follows an enquiry-led confirmation process. After you submit an enquiry, our concierge verifies live room availability and final pricing directly with ${hotel.name} before issuing a written quotation and confirmation.`,
    },
    {
      q: `Can I book multiple rooms or event spaces for weddings or corporate groups?`,
      a: `Yes. Use the enquiry form on this page to share your guest count, dates, and room requirements. We negotiate applicable group tariffs and coordinate banquet or wedding facilities where available.`,
    },
    {
      q: `How do cancellations and refunds work?`,
      a: hotel.cancellationPolicy || `Cancellation and refund terms vary by season, room plan, and group size. Exact policy details are clearly stated on your written quotation prior to payment.`,
    },
  ];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Hotel',
        name: hotel.name,
        description: hotel.description,
        image: galleryImages.map((g) => g.url),
        address: {
          '@type': 'PostalAddress',
          streetAddress: hotel.address,
          addressLocality: hotel.city,
          addressRegion: hotel.state,
          addressCountry: 'IN',
        },
        starRating: {
          '@type': 'Rating',
          ratingValue: hotel.starRating,
        },
        checkinTime: checkIn,
        checkoutTime: checkOut,
      },
      {
        '@type': 'FAQPage',
        mainEntity: propertyFaqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const scrollToEnquiry = () => {
    document.getElementById('enquiry-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-ivory">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header banner with photo */}
      <section className="relative bg-forest-dark text-white py-14 lg:py-20 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={galleryImages[0]?.url || getFallbackHotelImage(hotel.city, hotel.category)}
          alt={hotel.name}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/95 via-forest-dark/75 to-forest-dark/65" />
        <div className="container-luxury relative">
          <Link
            href="/hotels"
            className="inline-flex items-center gap-1.5 rounded-full bg-forest-dark/80 border border-white/25 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-white hover:border-gold hover:text-gold-light transition-colors mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Properties
          </Link>

          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="bg-gold text-white text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-md shadow-sm">
              {CATEGORY_LABELS[hotel.category] || hotel.category}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-forest-dark/80 border border-white/20 px-3 py-1 text-xs font-semibold text-white">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {hotel.starRating} Star Property
            </span>
            {hotel.hasWeddingFacilities && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-forest-dark/80 border border-gold/60 px-3 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Wedding &amp; Celebration Ready
              </span>
            )}
            {hotel.hasBanquetFacilities && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-forest-dark/80 border border-white/20 px-3 py-1 text-xs font-semibold text-white">
                <PartyPopper className="h-3.5 w-3.5 text-amber-300" /> Banquet Facilities
              </span>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-white">{hotel.name}</h1>
          {hotel.tagline && (
            <p className="mt-2 text-sm sm:text-base text-amber-200 font-medium max-w-2xl">
              {hotel.tagline}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm font-medium text-white">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-amber-300 shrink-0" />
              {hotel.address}, {hotel.city}, {hotel.state}
            </span>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-300 hover:underline"
            >
              View on Map <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </section>

      {/* Quick-Jump Section Bar */}
      <div className="sticky top-[68px] lg:top-[84px] z-30 bg-white border-b border-ivory-deep shadow-sm">
        <div className="container-luxury flex items-center justify-between gap-4 h-12 overflow-x-auto no-scrollbar">
          <nav className="flex items-center gap-5 text-xs font-bold text-charcoal whitespace-nowrap">
            <a href="#gallery" className="hover:text-gold-dark transition-colors">Photos</a>
            <a href="#overview" className="hover:text-gold-dark transition-colors">Overview</a>
            <a href="#highlights" className="hover:text-gold-dark transition-colors">Facilities</a>
            <a href="#rooms" className="hover:text-gold-dark transition-colors">Rooms &amp; Tariffs</a>
            <a href="#events" className="hover:text-gold-dark transition-colors">Weddings &amp; Groups</a>
            <a href="#location" className="hover:text-gold-dark transition-colors">Location</a>
            <a href="#reviews" className="hover:text-gold-dark transition-colors">Reviews</a>
            <a href="#policies" className="hover:text-gold-dark transition-colors">Policies</a>
            <a href="#faq" className="hover:text-gold-dark transition-colors">FAQ</a>
          </nav>
          <button
            type="button"
            onClick={scrollToEnquiry}
            className="hidden sm:inline-flex items-center gap-1 rounded-md bg-gold px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-gold-dark shrink-0"
          >
            Check Availability
          </button>
        </div>
      </div>

      {/* Main Content + Sticky Enquiry */}
      <section className="container-luxury py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <div className="lg:col-span-8 space-y-8">
          {/* Multi-Angle Interactive Photo Gallery */}
          <HotelGallerySection
            hotelName={hotel.name}
            city={hotel.city}
            category={hotel.category}
            hasWeddingFacilities={Boolean(hotel.hasWeddingFacilities)}
            images={hotel.images}
          />

          {/* Key Property Facts Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-white border border-ivory-deep p-4">
              <Building2 className="h-4 w-4 text-gold-dark mb-1.5" />
              <p className="text-[10px] uppercase tracking-wider text-muted font-semibold">Category</p>
              <p className="text-xs sm:text-sm font-bold text-forest mt-0.5">
                {CATEGORY_LABELS[hotel.category] || hotel.category}
              </p>
            </div>
            <div className="rounded-xl bg-white border border-ivory-deep p-4">
              <Star className="h-4 w-4 text-amber-500 mb-1.5" />
              <p className="text-[10px] uppercase tracking-wider text-muted font-semibold">Rating</p>
              <p className="text-xs sm:text-sm font-bold text-forest mt-0.5">
                {hotel.starRating} Star Class
              </p>
            </div>
            <div className="rounded-xl bg-white border border-ivory-deep p-4">
              <Clock className="h-4 w-4 text-gold-dark mb-1.5" />
              <p className="text-[10px] uppercase tracking-wider text-muted font-semibold">Check-In</p>
              <p className="text-xs sm:text-sm font-bold text-forest mt-0.5">{checkIn}</p>
            </div>
            <div className="rounded-xl bg-white border border-ivory-deep p-4">
              <Clock className="h-4 w-4 text-gold-dark mb-1.5" />
              <p className="text-[10px] uppercase tracking-wider text-muted font-semibold">Check-Out</p>
              <p className="text-xs sm:text-sm font-bold text-forest mt-0.5">{checkOut}</p>
            </div>
          </div>

          {/* Rich Overview & Description */}
          <div id="overview" className="scroll-mt-36 bg-white border border-ivory-deep rounded-xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-forest">
                About {hotel.displayName || hotel.name}
              </h2>
              {(hotel.establishedYear || hotel.totalRooms || hotel.totalFloors || hotel.totalCapacity || hotel.ownershipType) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {hotel.establishedYear && (
                    <span className="rounded-md bg-[#FAF8F3] border border-ivory-deep px-2.5 py-1 text-xs font-semibold text-charcoal">
                      Est. {hotel.establishedYear}
                    </span>
                  )}
                  {hotel.totalRooms && (
                    <span className="rounded-md bg-[#FAF8F3] border border-ivory-deep px-2.5 py-1 text-xs font-semibold text-charcoal">
                      {hotel.totalRooms} Rooms
                    </span>
                  )}
                  {hotel.totalFloors && (
                    <span className="rounded-md bg-[#FAF8F3] border border-ivory-deep px-2.5 py-1 text-xs font-semibold text-charcoal">
                      {hotel.totalFloors} Floors
                    </span>
                  )}
                  {hotel.totalCapacity && (
                    <span className="rounded-md bg-[#FAF8F3] border border-ivory-deep px-2.5 py-1 text-xs font-semibold text-charcoal">
                      Capacity: {hotel.totalCapacity} Guests
                    </span>
                  )}
                  {hotel.ownershipType && (
                    <span className="rounded-md bg-[#FAF8F3] border border-ivory-deep px-2.5 py-1 text-xs font-semibold text-charcoal">
                      {hotel.ownershipType}
                    </span>
                  )}
                  {hotel.gstRate !== undefined && hotel.gstRate !== null && (
                    <span className="rounded-md bg-[#FAF8F3] border border-ivory-deep px-2.5 py-1 text-xs font-semibold text-forest">
                      GST: {hotel.gstRate}%
                    </span>
                  )}
                </div>
              )}
            </div>

            <p className="text-sm sm:text-base text-charcoal leading-relaxed whitespace-pre-line">
              {hotel.description}
            </p>

            {Array.isArray(hotel.highlights) && hotel.highlights.length > 0 && (
              <div className="pt-4 border-t border-ivory-deep">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold-dark mb-2.5">
                  Property Highlights
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {hotel.highlights.map((item: string) => (
                    <div key={item} className="flex items-start gap-2 text-xs sm:text-sm text-charcoal">
                      <CheckCircle2 className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(hotel.virtualTourUrl || (Array.isArray(hotel.videoUrls) && hotel.videoUrls.length > 0)) && (
              <div className="pt-4 border-t border-ivory-deep flex flex-wrap gap-3">
                {hotel.virtualTourUrl && (
                  <a
                    href={hotel.virtualTourUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-forest text-white px-4 py-2 text-xs font-bold hover:bg-forest-dark transition-colors"
                  >
                    360° Virtual Tour <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {Array.isArray(hotel.videoUrls) &&
                  hotel.videoUrls.map((vUrl: string, i: number) => (
                    <a
                      key={vUrl}
                      href={vUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-deep bg-[#FAF8F3] text-forest px-4 py-2 text-xs font-bold hover:border-gold transition-colors"
                    >
                      Property Video {i + 1} <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ))}
              </div>
            )}

            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {getCityContextParagraph(hotel.city, hotel.state, hotel.category)}
            </p>

            <div className="pt-4 border-t border-ivory-deep">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gold-dark mb-2.5">
                Ideal For
              </p>
              <div className="flex flex-wrap gap-2">
                {idealFor.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-ivory border border-ivory-deep px-3 py-1 text-xs font-semibold text-forest"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Facilities & Highlights */}
          <div id="highlights" className="scroll-mt-36 bg-white border border-ivory-deep rounded-xl p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-forest mb-2">
              Facilities &amp; Guest Services
            </h2>
            <p className="text-xs text-muted mb-5">
              Specific room amenities and seasonal facilities are confirmed on your written quotation.
            </p>
            {hotel.facilities && hotel.facilities.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {hotel.facilities.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-2.5 rounded-lg bg-[#FAF8F3] border border-ivory-deep px-3.5 py-2.5 text-sm text-charcoal font-medium"
                  >
                    <CheckCircle2 className="h-4 w-4 text-forest shrink-0" />
                    {f.name}
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-charcoal">
                {[
                  'Concierge-verified room availability',
                  'Flexible group & family room coordination',
                  'GST-compliant quotation & invoicing',
                  'Local travel & check-in assistance',
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2.5 rounded-lg bg-[#FAF8F3] border border-ivory-deep px-3.5 py-2.5 font-medium"
                  >
                    <CheckCircle2 className="h-4 w-4 text-forest shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Room Categories */}
          <div id="rooms" className="scroll-mt-36 space-y-4">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-forest">
                Room Categories &amp; Indicative Tariffs
              </h2>
              <p className="text-xs text-muted mt-1">
                All tariffs are indicative. Live room availability and final negotiated pricing are confirmed upon enquiry.
              </p>
            </div>

            {hotel.roomTypes && hotel.roomTypes.length > 0 ? (
              hotel.roomTypes.map((room) => (
                <div
                  key={room.id}
                  className="bg-white border border-ivory-deep rounded-xl p-6 flex flex-col sm:flex-row justify-between gap-6 hover:border-gold transition-colors"
                >
                  <div className="space-y-2 flex-1">
                    <span className="badge-gold">{room.category}</span>
                    <h3 className="font-serif text-2xl font-semibold text-forest">{room.name}</h3>
                    <p className="text-sm text-muted leading-relaxed">{room.description}</p>
                    <div className="flex flex-wrap gap-4 text-xs text-charcoal pt-1 font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <BedDouble className="h-3.5 w-3.5 text-gold-dark" /> {room.bedConfiguration}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-gold-dark" /> Up to {room.maxAdults} Adults, {room.maxChildren} Child
                      </span>
                      {room.sizeSqFt && <span>{room.sizeSqFt} sq. ft.</span>}
                    </div>
                  </div>
                  <div className="sm:text-right shrink-0 flex flex-col justify-center gap-1">
                    <span className="text-[10px] uppercase tracking-widest text-muted">Weekday from</span>
                    <span className="font-serif text-3xl font-bold text-forest">
                      {formatInr(room.weekdayPrice)}
                    </span>
                    <span className="text-xs text-muted">Weekend: {formatInr(room.weekendPrice)}</span>
                    <button
                      type="button"
                      onClick={scrollToEnquiry}
                      className="mt-2 inline-flex items-center justify-center rounded-md bg-forest px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-forest-light transition-colors"
                    >
                      Request Quote
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white border border-ivory-deep rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-xl font-semibold text-forest">
                    Standard, Deluxe &amp; Family Room Options
                  </h3>
                  <p className="text-xs sm:text-sm text-muted mt-1">
                    Exact room types, bed configurations, and meal plans for {hotel.name} are shared directly with your written quotation.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={scrollToEnquiry}
                  className="btn-gold py-2.5 px-5 text-xs uppercase tracking-wider shrink-0"
                >
                  Request Room List
                </button>
              </div>
            )}
          </div>

          {/* Weddings, Banquets & Group Bookings */}
          <div
            id="events"
            className="scroll-mt-36 rounded-2xl bg-forest-dark text-white p-6 sm:p-8 border border-gold/30"
          >
            <div className="flex items-start gap-3 mb-3">
              <span className="h-10 w-10 rounded-lg bg-gold text-white flex items-center justify-center shrink-0">
                <CalendarHeart className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-serif text-2xl font-semibold text-white">
                  {hotel.hasWeddingFacilities || hotel.hasBanquetFacilities
                    ? 'Destination Weddings, Banquets & Room Blocks'
                    : 'Group Bookings & Corporate Room Blocks'}
                </h2>
                <p className="text-xs sm:text-sm text-ivory/90 mt-1 leading-relaxed">
                  Planning a celebration, family reunion, or corporate offsite near {hotel.city}? Our concierge team coordinates multi-room blocks, meal plans, and venue availability directly with {hotel.name}.
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={scrollToEnquiry}
                className="btn-gold py-2.5 px-5 text-xs uppercase tracking-wider"
              >
                Request Group / Event Quote
              </button>
              <Link
                href="/weddings"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:border-gold transition-colors"
              >
                Explore Wedding Venues
              </Link>
              <Link
                href="/banquets"
                className="inline-flex items-center gap-1.5 rounded-md border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:border-gold transition-colors"
              >
                View Banquet Halls
              </Link>
            </div>

            {(() => {
              const hAny = hotel as unknown as {
                propertyVenues?: Array<Record<string, unknown>>;
                eventPackages?: Array<Record<string, unknown>>;
                eventConfig?: Record<string, unknown> | null;
              };
              const pVenues = hAny.propertyVenues || [];
              const pPkgs = hAny.eventPackages || [];
              const parseArr = (raw: unknown): string[] => {
                if (Array.isArray(raw)) return raw.map(String);
                if (typeof raw !== 'string') return [];
                try {
                  const p = JSON.parse(raw);
                  return Array.isArray(p) ? p.map(String) : [];
                } catch {
                  return [];
                }
              };
              const eventCats = parseArr(hAny.eventConfig?.eventCategoriesJson);
              const weddingSvcs = parseArr(hAny.eventConfig?.weddingServicesJson);
              const corpTech = parseArr(hAny.eventConfig?.corporateTechJson);

              if (pVenues.length === 0 && pPkgs.length === 0 && eventCats.length === 0) return null;

              return (
                <div className="mt-6 pt-6 border-t border-white/15 space-y-5">
                  {eventCats.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {eventCats.slice(0, 10).map((cat) => (
                        <span key={cat} className="rounded-full bg-white/10 border border-white/20 px-2.5 py-1 text-[10px] font-semibold text-amber-200">
                          {cat}
                        </span>
                      ))}
                    </div>
                  )}

                  {pVenues.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                        Available Event &amp; Wedding Venues ({pVenues.length})
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {pVenues.map((v) => {
                          const imgs = parseArr(v.imagesJson);
                          return (
                            <div key={String(v.id)} className="rounded-xl bg-white/10 border border-white/15 p-3.5 space-y-2">
                              <div className="flex items-start gap-3">
                                {imgs[0] && (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={imgs[0]} alt={String(v.name)} className="h-14 w-20 rounded-lg object-cover shrink-0 border border-white/20" />
                                )}
                                <div className="min-w-0">
                                  <p className="font-serif font-bold text-base text-white">{String(v.name)}</p>
                                  <p className="text-[11px] text-ivory/80">
                                    {String(v.venueType)} · {String(v.locationType)}
                                    {v.areaSqFt ? ` · ${String(v.areaSqFt)} sq ft` : ''}
                                  </p>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2 text-[10px] text-amber-100">
                                {v.maxSeating ? <span>Seating: {String(v.minSeating || 0)}–{String(v.maxSeating)}</span> : null}
                                {v.floatingCapacity ? <span>· Floating: {String(v.floatingCapacity)}</span> : null}
                                {v.theatreCapacity ? <span>· Theatre: {String(v.theatreCapacity)}</span> : null}
                                {v.rentalFullDay ? <span>· From {formatInr(Number(v.rentalFullDay))}</span> : null}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {pPkgs.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                        Event &amp; Wedding Packages ({pPkgs.length})
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {pPkgs.map((pkg) => {
                          const inc = parseArr(pkg.inclusionsJson);
                          return (
                            <div key={String(pkg.id)} className="rounded-xl bg-white/10 border border-gold/40 p-4 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[9px] font-bold uppercase tracking-wider rounded bg-gold px-2 py-0.5 text-white">
                                  {String(pkg.tier)}
                                </span>
                                {Boolean(pkg.isPopular) && (
                                  <span className="text-[9px] font-bold text-amber-300">★ Popular</span>
                                )}
                              </div>
                              <p className="font-serif font-bold text-base text-white">{String(pkg.name)}</p>
                              <p className="text-xs font-bold text-amber-200">
                                {pkg.pricePerGuest ? `${formatInr(Number(pkg.pricePerGuest))} / guest` : pkg.fullVenueRental ? formatInr(Number(pkg.fullVenueRental)) : 'Custom Quote'}
                              </p>
                              {inc.length > 0 && (
                                <p className="text-[11px] text-ivory/80 line-clamp-2">{inc.join(' · ')}</p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(weddingSvcs.length > 0 || corpTech.length > 0) && (
                    <p className="text-[11px] text-ivory/75">
                      {weddingSvcs.length > 0 && <><strong className="text-amber-200">Services:</strong> {weddingSvcs.slice(0, 6).join(', ')}. </>}
                      {corpTech.length > 0 && <><strong className="text-amber-200">Corporate AV:</strong> {corpTech.slice(0, 5).join(', ')}.</>}
                    </p>
                  )}
                </div>
              );
            })()}
          </div>

          {/* Location & Nearby Attractions */}
          <div id="location" className="scroll-mt-36 bg-white border border-ivory-deep rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-forest">Location &amp; Nearby</h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-charcoal">
                  <MapPin className="h-4 w-4 text-gold-dark shrink-0" />
                  {hotel.address}, {hotel.city}, {hotel.state}, India
                </p>
              </div>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline py-2 px-4 text-xs shrink-0"
              >
                Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {hotel.nearbyAttractions && hotel.nearbyAttractions.length > 0 && (
              <div className="pt-4 border-t border-ivory-deep">
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold-dark mb-3">
                  Nearby Landmarks &amp; Attractions
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-charcoal">
                  {hotel.nearbyAttractions.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-gold-dark shrink-0" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Live Guest Ratings & Reviews */}
          <HotelReviewsSection
            hotelId={hotel.id}
            hotelName={hotel.name}
            slug={hotel.slug}
            initialReviews={
              ((hotel as unknown as { reviews?: Array<{ id: string; authorName: string; rating: number; title?: string | null; comment: string; source?: string | null; createdAt: string }> }).reviews) || []
            }
          />

          {/* Policies, House Rules & Terms */}
          <div id="policies" className="scroll-mt-36 bg-white border border-ivory-deep rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-2xl font-semibold text-forest">
                House Rules, Policies &amp; Terms
              </h2>
              <span className="text-xs font-bold text-gold-dark uppercase tracking-wider">
                Check-in {checkIn} · Check-out {checkOut}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-sm">
              {[
                { label: 'Early Check-In Policy', value: hotel.earlyCheckInPolicy },
                { label: 'Late Check-Out Policy', value: hotel.lateCheckOutPolicy },
                { label: 'Child & Extra Bed Policy', value: hotel.childPolicy },
                { label: 'Pet Policy', value: hotel.petPolicy },
                { label: 'Smoking Policy', value: hotel.smokingPolicy },
                { label: 'Guest ID Requirement', value: hotel.idRequirement || 'Valid government-issued photo ID is required for all adult guests at check-in.' },
                { label: 'No-Show Policy', value: hotel.noShowPolicy },
                { label: 'Advance Payment Policy', value: hotel.advancePaymentPolicy },
              ]
                .filter((p) => Boolean(p.value))
                .map((p) => (
                  <div key={p.label} className="rounded-lg bg-[#FAF8F3] border border-ivory-deep p-3.5 space-y-1">
                    <p className="text-xs font-bold text-forest uppercase tracking-wider">{p.label}</p>
                    <p className="text-xs text-charcoal leading-relaxed whitespace-pre-line">{p.value}</p>
                  </div>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-lg bg-[#FAF8F3] border border-ivory-deep p-4 space-y-1.5">
                <p className="font-bold text-forest flex items-center gap-1.5">
                  <FileCheck2 className="h-4 w-4 text-gold-dark" /> Property Policies &amp; Terms
                </p>
                <p className="text-xs sm:text-sm text-charcoal leading-relaxed whitespace-pre-line">
                  {hotel.policies || 'Valid government-issued photo ID is required for all adult guests at check-in. Special requests are subject to hotel availability.'}
                </p>
              </div>
              <div className="rounded-lg bg-[#FAF8F3] border border-ivory-deep p-4 space-y-1.5">
                <p className="font-bold text-forest flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-gold-dark" /> Cancellation &amp; Refund Policy
                </p>
                <p className="text-xs sm:text-sm text-charcoal leading-relaxed whitespace-pre-line">
                  {hotel.cancellationPolicy || 'Exact cancellation deadlines, peak-date terms, and refund timelines are shared transparently in your written quotation before confirmation.'}
                </p>
              </div>
            </div>
            <div className="rounded-lg bg-forest/5 border border-forest/15 p-4 flex items-start gap-3 text-xs sm:text-sm text-forest">
              <ShieldCheck className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
              <p>
                <strong>Hotel Travel Mitra Honest Booking Guarantee:</strong> Submitting an enquiry is free. We never falsely display live availability or charge you before verifying the room directly with <strong>{hotel.name}</strong>.
              </p>
            </div>
          </div>

          {/* Property FAQ Accordion */}
          <div id="faq" className="scroll-mt-36 bg-white border border-ivory-deep rounded-xl p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-semibold text-forest flex items-center gap-2 mb-5">
              <HelpCircle className="h-5 w-5 text-gold-dark" />
              Frequently Asked Questions
            </h2>
            <div className="space-y-2.5">
              {propertyFaqs.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="rounded-xl border border-ivory-deep bg-[#FAF8F3] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      aria-expanded={open}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-forest"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 text-gold-dark shrink-0 transition-transform duration-200',
                          open && 'rotate-180',
                        )}
                      />
                    </button>
                    {open && (
                      <div className="px-5 pb-4 text-xs sm:text-sm text-charcoal leading-relaxed border-t border-ivory-deep/60 pt-3">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sticky Enquiry Sidebar */}
        <aside id="enquiry-form" className="lg:col-span-4 scroll-mt-36">
          <div className="lg:sticky lg:top-[152px] bg-white border border-gold/40 rounded-xl shadow-luxury p-6">
            <div className="mb-4 pb-4 border-b border-ivory-deep">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs uppercase tracking-widest text-muted">Indicative Tariff</span>
                <div className="text-right">
                  <span className="font-serif text-2xl font-bold text-forest">
                    {formatInr(hotel.startingPrice)}
                  </span>
                  {hasNumericTariff(hotel.startingPrice) && (
                    <span className="text-xs text-muted"> / night</span>
                  )}
                </div>
              </div>
              <p className="text-[11px] text-muted mt-1 text-right">
                Tariffs vary by season, dates, occupancy &amp; meal plan
              </p>
            </div>
            <HotelEnquiryForm
              hotelId={hotel.id}
              hotelName={hotel.name}
              destinationText={`${hotel.city}, ${hotel.state}`}
            />
          </div>
        </aside>
      </section>

      {/* Lightbox Modal */}
      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[120] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close gallery"
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + galleryImages.length) % galleryImages.length);
                }}
                aria-label="Previous photo"
                className="absolute left-4 h-10 w-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % galleryImages.length);
                }}
                aria-label="Next photo"
                className="absolute right-4 h-10 w-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={galleryImages[lightboxIdx]?.url}
            alt={galleryImages[lightboxIdx]?.alt}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[84vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
          <p className="absolute bottom-5 text-xs text-white/85">
            {lightboxIdx + 1} / {galleryImages.length} — {galleryImages[lightboxIdx]?.alt}
          </p>
        </div>
      )}
    </div>
  );
}
