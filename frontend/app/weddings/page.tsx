'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  Building2,
  CalendarHeart,
  CheckCircle2,
  MapPin,
  Package,
  Search,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { catalogService, enquiryService } from '@/services/catalog.service';
import { SectionHeading } from '@/components/SectionHeading';
import { cn, formatInr } from '@/lib/utils';
import { getFallbackHotelImage } from '@/components/HotelCard';

const weddingSchema = z.object({
  contactName: z.string().min(2),
  contactEmail: z.string().email(),
  contactPhone: z.string().min(8),
  destinationText: z.string().min(2),
  eventDateRange: z.string().optional(),
  guestCount: z.coerce.number().min(10),
  weddingDays: z.coerce.number().min(1).max(10),
  approximateBudget: z.coerce.number().optional(),
  needsAccommodation: z.boolean().optional(),
  needsCatering: z.boolean().optional(),
  needsDecoration: z.boolean().optional(),
  needsPhotography: z.boolean().optional(),
  specialRequirements: z.string().optional(),
});

type WeddingForm = z.infer<typeof weddingSchema>;

function parseArr(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw !== 'string') return [];
  try {
    const p = JSON.parse(raw);
    return Array.isArray(p) ? p.map(String) : [];
  } catch {
    return [];
  }
}

export default function WeddingsPage() {
  const [styleFilter, setStyleFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [venueTypeFilter, setVenueTypeFilter] = useState('');
  const [minGuests, setMinGuests] = useState('');
  const [refCode, setRefCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: venuesRes } = useQuery({
    queryKey: ['wedding-venues', styleFilter],
    queryFn: () => catalogService.getWeddingVenues({ style: styleFilter || undefined }),
  });

  const { data: marketRes } = useQuery({
    queryKey: ['events-marketplace', cityFilter, venueTypeFilter, minGuests],
    queryFn: () =>
      catalogService.getEventsMarketplace({
        city: cityFilter || undefined,
        venueType: venueTypeFilter || undefined,
        minGuests: minGuests ? parseInt(minGuests, 10) : undefined,
      }),
  });

  const { data: weddingHotelsRes } = useQuery({
    queryKey: ['wedding-ready-hotels', cityFilter],
    queryFn: () =>
      catalogService.getHotels({
        search: cityFilter || undefined,
        sort: 'featured',
        limit: 12,
      }),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<WeddingForm>({
    resolver: zodResolver(weddingSchema),
    defaultValues: { guestCount: 200, weddingDays: 2, needsAccommodation: true },
  });

  const onSubmit = async (values: WeddingForm) => {
    setErrorMsg(null);
    try {
      const res = await enquiryService.submitWeddingEnquiry(values);
      setRefCode(res.data.referenceCode);
      reset();
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const curatedVenues = venuesRes?.data || [];
  const liveVenues = marketRes?.data?.venues || [];
  const livePackages = marketRes?.data?.packages || [];
  const weddingHotels = (weddingHotelsRes?.data || []).filter(
    (h) => h.hasWeddingFacilities || h.hasBanquetFacilities,
  );

  return (
    <div className="bg-[#F8F7F3]">
      {/* Hero */}
      <section className="relative bg-[#142C3E] text-white py-20 lg:py-28 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/wedding-beach.jpg"
          alt="Luxury beachfront wedding mandap at sunset"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#142C3E]/85 via-[#142C3E]/70 to-[#142C3E]/95" />
        <div className="container-luxury relative max-w-4xl text-center space-y-5">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#142C3E]/80 border border-[#C6A15B]/70 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-amber-200 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Hotel Travel Mitra Celebrations
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold">
            Destination weddings &amp; royal celebrations.
          </h1>
          <p className="text-base sm:text-lg text-ivory/90 leading-relaxed max-w-2xl mx-auto">
            Beachfront resorts in Puri &amp; Goa, heritage palaces, poolside lawns, and curated banquet halls — with live venue capacities, wedding packages, and guest room blocks.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {['Outdoor Wedding Lawn', 'Indoor Banquet Hall', 'Beachside Venue', 'Poolside Venue', 'Rooftop Venue', 'Ballroom'].map((vt) => (
              <button
                key={vt}
                type="button"
                onClick={() => setVenueTypeFilter(venueTypeFilter === vt ? '' : vt)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all',
                  venueTypeFilter === vt
                    ? 'bg-[#C6A15B] text-[#142C3E] border-[#C6A15B]'
                    : 'bg-white/10 text-white border-white/25 hover:border-amber-300',
                )}
              >
                {vt}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="container-luxury -mt-7 relative z-10">
        <div className="bg-white border border-ivory-deep rounded-2xl shadow-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              placeholder="City (e.g. Puri, Bhubaneswar)"
              className="input-luxury h-10 pl-9 text-xs"
            />
          </div>
          <select
            value={venueTypeFilter}
            onChange={(e) => setVenueTypeFilter(e.target.value)}
            className="input-luxury h-10 text-xs"
          >
            <option value="">All Venue Types</option>
            <option value="Outdoor Wedding Lawn">Outdoor Wedding Lawn</option>
            <option value="Indoor Banquet Hall">Indoor Banquet Hall</option>
            <option value="Beachside Venue">Beachside Venue</option>
            <option value="Poolside Venue">Poolside Venue</option>
            <option value="Garden Venue">Garden Venue</option>
            <option value="Rooftop Venue">Rooftop Venue</option>
            <option value="Ballroom">Ballroom</option>
            <option value="Heritage Courtyard">Heritage Courtyard</option>
          </select>
          <select
            value={minGuests}
            onChange={(e) => setMinGuests(e.target.value)}
            className="input-luxury h-10 text-xs"
          >
            <option value="">Any Guest Count</option>
            <option value="100">100+ Guests</option>
            <option value="200">200+ Guests</option>
            <option value="350">350+ Guests</option>
            <option value="500">500+ Guests</option>
            <option value="1000">1000+ Guests</option>
          </select>
          <a
            href="#wedding-enquiry"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#087E83] hover:bg-[#06666A] text-white text-xs font-bold uppercase tracking-wider h-10 px-4"
          >
            <CalendarHeart className="h-4 w-4" /> Request Proposal
          </a>
        </div>
      </div>

      {/* Live Configured Property Venues */}
      {liveVenues.length > 0 && (
        <section className="container-luxury pt-14">
          <SectionHeading
            eyebrow="Live Partner Venues"
            title="Verified lawns, ballrooms & beachfront spaces."
            description="Detailed venues configured directly by partnered hotels and resorts with seating setups and rental tariffs."
          />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveVenues.map((v) => {
              const imgs = parseArr(v.imagesJson);
              const cover =
                imgs[0] || getFallbackHotelImage(v.hotel?.city || 'Puri', v.hotel?.category || 'LUXURY_RESORT');
              return (
                <article
                  key={String(v.id)}
                  className="bg-white border border-ivory-deep rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[#C6A15B]/60 transition-all flex flex-col"
                >
                  <div className="relative h-48 bg-ivory overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cover} alt={String(v.name)} className="h-full w-full object-cover" />
                    <span className="absolute top-3 left-3 rounded-full bg-[#142C3E]/90 text-amber-200 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
                      {String(v.venueType)}
                    </span>
                    <span className="absolute top-3 right-3 rounded-full bg-white/95 text-[#142C3E] px-2.5 py-0.5 text-[10px] font-bold">
                      {String(v.locationType)}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-serif text-xl font-bold text-[#142C3E] leading-snug">
                        {String(v.name)}
                      </h3>
                      {v.hotel && (
                        <p className="text-xs font-semibold text-[#087E83] flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5 shrink-0" />
                          {v.hotel.name} · {v.hotel.city}
                        </p>
                      )}
                      {Boolean(v.description) && (
                        <p className="text-xs text-charcoal line-clamp-2">{String(v.description)}</p>
                      )}
                      <div className="grid grid-cols-3 gap-1.5 text-[10px] text-center pt-1">
                        <div className="rounded bg-[#FAF8F4] border border-ivory-deep py-1.5">
                          <span className="block text-muted uppercase text-[9px]">Seated</span>
                          <span className="font-bold text-[#142C3E]">{String(v.maxSeating || '—')}</span>
                        </div>
                        <div className="rounded bg-[#FAF8F4] border border-ivory-deep py-1.5">
                          <span className="block text-muted uppercase text-[9px]">Floating</span>
                          <span className="font-bold text-[#142C3E]">{String(v.floatingCapacity || '—')}</span>
                        </div>
                        <div className="rounded bg-[#FAF8F4] border border-ivory-deep py-1.5">
                          <span className="block text-muted uppercase text-[9px]">Area</span>
                          <span className="font-bold text-[#142C3E]">{v.areaSqFt ? `${String(v.areaSqFt)} sqft` : '—'}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1 text-[10px] font-semibold">
                        {Boolean(v.hasStage) && <span className="rounded bg-ivory px-2 py-0.5 border border-ivory-deep">Stage</span>}
                        {Boolean(v.hasDecoration) && <span className="rounded bg-ivory px-2 py-0.5 border border-ivory-deep">Decor</span>}
                        {Boolean(v.hasAc) && <span className="rounded bg-ivory px-2 py-0.5 border border-ivory-deep">AC</span>}
                        {v.parkingCapacity ? <span className="rounded bg-ivory px-2 py-0.5 border border-ivory-deep">{String(v.parkingCapacity)} Cars</span> : null}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-ivory-deep flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] uppercase text-muted">Full-Day Rental</span>
                        <span className="font-serif text-lg font-bold text-[#142C3E]">
                          {v.rentalFullDay ? formatInr(Number(v.rentalFullDay)) : 'On Request'}
                        </span>
                      </div>
                      {v.hotel?.slug && (
                        <Link
                          href={`/hotels/${v.hotel.slug}#events`}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#142C3E] hover:bg-[#1E3F58] px-3.5 py-2 text-xs font-bold text-white"
                        >
                          View Property <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Live Featured Wedding Packages */}
      {livePackages.length > 0 && (
        <section className="container-luxury pt-14">
          <SectionHeading
            eyebrow="Wedding & Event Packages"
            title="Curated celebration packages from partner resorts."
          />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {livePackages.map((pkg) => {
              const inc = parseArr(pkg.inclusionsJson);
              return (
                <div
                  key={String(pkg.id)}
                  className={cn(
                    'rounded-2xl border bg-white p-6 flex flex-col justify-between shadow-sm space-y-4',
                    pkg.isPopular ? 'border-[#C6A15B] ring-2 ring-[#C6A15B]/25' : 'border-ivory-deep',
                  )}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#142C3E] text-amber-200 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                        <Package className="h-3 w-3" /> {String(pkg.tier)}
                      </span>
                      {Boolean(pkg.isPopular) && (
                        <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                          ★ Popular
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-2xl font-bold text-[#142C3E]">{String(pkg.name)}</h3>
                    {pkg.hotel && (
                      <p className="text-xs font-semibold text-[#087E83]">
                        {pkg.hotel.name} · {pkg.hotel.city}
                      </p>
                    )}
                    <div className="font-serif text-2xl font-bold text-[#142C3E]">
                      {pkg.pricePerGuest ? `${formatInr(Number(pkg.pricePerGuest))} / guest` : pkg.fullVenueRental ? formatInr(Number(pkg.fullVenueRental)) : 'Custom Quote'}
                    </div>
                    {inc.length > 0 && (
                      <ul className="space-y-1.5 text-xs text-charcoal">
                        {inc.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#087E83] shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="pt-4 border-t border-ivory-deep flex items-center justify-between gap-2">
                    <span className="text-[11px] text-muted">
                      {pkg.minGuests ? `Min ${String(pkg.minGuests)} guests` : 'Flexible guest count'}
                    </span>
                    {pkg.hotel?.slug && (
                      <Link
                        href={`/hotels/${pkg.hotel.slug}#events`}
                        className="text-xs font-bold text-[#087E83] hover:underline inline-flex items-center gap-1"
                      >
                        View Details <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Wedding-Ready Partner Hotels */}
      {weddingHotels.length > 0 && (
        <section className="container-luxury pt-14">
          <SectionHeading
            eyebrow="Wedding-Ready Properties"
            title="Hotels & resorts hosting destination weddings."
            description="Every property below supports group room blocks, celebrations, and verified concierge quotation."
          />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {weddingHotels.map((h) => {
              const img = h.images?.[0]?.url || getFallbackHotelImage(h.city, h.category);
              return (
                <Link
                  key={h.id}
                  href={`/hotels/${h.slug}#events`}
                  className="group bg-white border border-ivory-deep rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[#C6A15B]/60 transition-all flex flex-col"
                >
                  <div className="relative h-48 overflow-hidden bg-ivory">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt={h.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#142C3E]/90 text-white px-2.5 py-1 text-[10px] font-bold">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {h.starRating}★
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-[#142C3E] group-hover:text-[#087E83] transition-colors">
                        {h.name}
                      </h3>
                      <p className="text-xs text-muted flex items-center gap-1 mt-1">
                        <MapPin className="h-3.5 w-3.5 text-gold-dark" /> {h.city}, {h.state}
                      </p>
                      <div className="flex flex-wrap gap-1.5 mt-3 text-[10px] font-bold">
                        {h.hasWeddingFacilities && (
                          <span className="rounded-full bg-rose-50 text-rose-800 border border-rose-200 px-2.5 py-0.5">
                            Wedding Ready
                          </span>
                        )}
                        {h.hasBanquetFacilities && (
                          <span className="rounded-full bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-0.5">
                            Banquet Hall
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="pt-3 border-t border-ivory-deep flex items-center justify-between text-xs">
                      <span className="font-bold text-[#142C3E]">
                        {h.startingPrice ? `Rooms from ${formatInr(h.startingPrice)}` : 'Group Rates on Request'}
                      </span>
                      <span className="font-bold text-[#087E83] inline-flex items-center gap-1">
                        Explore <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Curated Wedding Venues Directory */}
      <section className="container-luxury py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <SectionHeading eyebrow="Curated Venues" title="Signature wedding resorts & celebration lawns." />
          <select
            value={styleFilter}
            onChange={(e) => setStyleFilter(e.target.value)}
            className="input-luxury sm:w-56"
          >
            <option value="">All Wedding Styles</option>
            <option value="BEACH">Beach Weddings</option>
            <option value="PALACE">Palace Weddings</option>
            <option value="GARDEN">Garden Weddings</option>
            <option value="HERITAGE">Heritage Weddings</option>
            <option value="RESORT">Luxury Resort Weddings</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {curatedVenues.length > 0 ? (
            curatedVenues.map((v) => (
              <div key={v.id} className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="badge-gold mb-3">{v.style} Wedding</span>
                  <h3 className="font-serif text-2xl text-forest">{v.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                    <MapPin className="h-3.5 w-3.5 text-gold-dark" /> {v.location}
                  </p>
                  <p className="mt-3 text-sm text-charcoal leading-relaxed">{v.description}</p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-forest font-medium">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-gold-dark" /> {v.guestCapacityMin}–{v.guestCapacityMax} guests
                    </span>
                    {v.roomCount && <span>{v.roomCount} rooms</span>}
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-ivory-deep flex items-baseline justify-between">
                  <span className="text-[11px] uppercase tracking-wider text-muted">Package from</span>
                  <span className="font-serif text-xl font-semibold text-forest">
                    {formatInr(v.startingPackagePrice)}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full bg-white border border-ivory-deep rounded-2xl p-10 text-center text-sm text-muted">
              Submit your wedding requirements below and our destination wedding desk will share curated venue proposals.
            </div>
          )}
        </div>
      </section>

      {/* Wedding Enquiry Form */}
      <section id="wedding-enquiry" className="scroll-mt-24 py-16 bg-white border-t border-ivory-deep">
        <div className="container-luxury max-w-3xl">
          <SectionHeading
            eyebrow="Start Planning"
            title="Request a bespoke wedding proposal."
            description="Share your preferred destination, approximate guest count, and services needed. Our wedding desk will prepare curated venue options and quotations."
            align="center"
          />

          <div className="mt-10 bg-[#F8F7F3] border border-[#C6A15B]/50 rounded-2xl p-6 sm:p-10 shadow-sm">
            {refCode ? (
              <div className="text-center py-8 space-y-3">
                <CheckCircle2 className="h-12 w-12 text-[#087E83] mx-auto" />
                <h3 className="font-serif text-3xl text-[#142C3E]">Wedding Enquiry Received</h3>
                <p className="text-sm text-charcoal">
                  Reference ID: <strong className="font-mono text-[#142C3E]">{refCode}</strong>
                </p>
                <p className="text-xs text-muted max-w-md mx-auto">
                  A dedicated wedding specialist will contact you shortly with curated venues, availability, and custom quotations.
                </p>
                <button type="button" onClick={() => setRefCode(null)} className="btn-outline mt-3 text-xs">
                  Submit Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {errorMsg && (
                  <p className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700 font-semibold">
                    {errorMsg}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input {...register('contactName')} placeholder="Your Full Name *" className="input-luxury" />
                  <input {...register('contactPhone')} placeholder="Mobile Number *" className="input-luxury" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input {...register('contactEmail')} type="email" placeholder="Email Address *" className="input-luxury" />
                  <input {...register('destinationText')} placeholder="Preferred Destination (e.g. Puri, Goa) *" className="input-luxury" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input {...register('eventDateRange')} placeholder="Tentative Dates" className="input-luxury" />
                  <input {...register('guestCount')} type="number" placeholder="Expected Guests *" className="input-luxury" />
                  <input {...register('weddingDays')} type="number" placeholder="Event Days *" className="input-luxury" />
                </div>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-charcoal pt-1">
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" {...register('needsAccommodation')} /> Guest Rooms</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" {...register('needsCatering')} /> Catering</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" {...register('needsDecoration')} /> Decoration</label>
                  <label className="inline-flex items-center gap-1.5"><input type="checkbox" {...register('needsPhotography')} /> Photography</label>
                </div>
                <textarea {...register('specialRequirements')} rows={3} placeholder="Tell us about ceremonies, budget, themes or venue preferences..." className="input-luxury h-auto py-3" />
                <button type="submit" disabled={isSubmitting} className="w-full rounded-lg bg-[#142C3E] hover:bg-[#1E3F58] text-white font-bold text-xs uppercase tracking-widest py-3.5 transition-colors">
                  {isSubmitting ? 'Submitting Proposal Request...' : 'Request Wedding Proposal'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
