'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Briefcase, Building2, MapPin, Search, Users } from 'lucide-react';
import { catalogService } from '@/services/catalog.service';
import { SectionHeading } from '@/components/SectionHeading';
import { cn, formatInr } from '@/lib/utils';
import { getFallbackHotelImage } from '@/components/HotelCard';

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

export default function BanquetsPage() {
  const [city, setCity] = useState('');
  const [venueType, setVenueType] = useState('');
  const [minGuests, setMinGuests] = useState('');

  const { data } = useQuery({
    queryKey: ['banquets', city],
    queryFn: () => catalogService.getBanquets(city || undefined),
  });

  const { data: marketRes } = useQuery({
    queryKey: ['events-marketplace', city, venueType, minGuests],
    queryFn: () =>
      catalogService.getEventsMarketplace({
        city: city || undefined,
        venueType: venueType || undefined,
        minGuests: minGuests ? parseInt(minGuests, 10) : undefined,
      }),
  });

  const banquets = data?.data || [];
  const liveVenues = marketRes?.data?.venues || [];

  return (
    <div className="bg-[#F8F7F3]">
      {/* Hero */}
      <section className="relative bg-[#142C3E] text-white py-20 lg:py-24 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/banquet-hall.jpg"
          alt="Grand luxury banquet ballroom"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#142C3E]/85 via-[#142C3E]/70 to-[#142C3E]/95" />
        <div className="container-luxury relative max-w-4xl space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#142C3E]/80 border border-[#C6A15B]/70 px-4 py-1 text-xs font-bold uppercase tracking-[0.22em] text-amber-200">
            <Briefcase className="h-3.5 w-3.5 text-amber-300" /> Banquet, MICE &amp; Event Spaces
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold">
            Banquet halls, lawns &amp; corporate event venues.
          </h1>
          <p className="text-sm sm:text-base text-ivory/90 max-w-2xl">
            Discover pillarless ballrooms, outdoor wedding lawns, conference halls, boardrooms, and poolside spaces with verified seating capacities and direct concierge quotes.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {['Indoor Banquet Hall', 'Conference Hall', 'Boardroom', 'Outdoor Wedding Lawn', 'Ballroom', 'Rooftop Venue', 'Poolside Venue'].map((vt) => (
              <button
                key={vt}
                type="button"
                onClick={() => setVenueType(venueType === vt ? '' : vt)}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-all',
                  venueType === vt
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

      {/* Filters */}
      <div className="container-luxury -mt-7 relative z-10">
        <div className="bg-white border border-ivory-deep rounded-2xl shadow-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City (e.g. Bhubaneswar, Puri)"
              className="input-luxury h-10 pl-9 text-xs"
            />
          </div>
          <select value={venueType} onChange={(e) => setVenueType(e.target.value)} className="input-luxury h-10 text-xs">
            <option value="">All Space Types</option>
            <option value="Indoor Banquet Hall">Indoor Banquet Hall</option>
            <option value="Outdoor Wedding Lawn">Outdoor Wedding Lawn</option>
            <option value="Conference Hall">Conference Hall</option>
            <option value="Ballroom">Ballroom</option>
            <option value="Poolside Venue">Poolside Venue</option>
            <option value="Rooftop Venue">Rooftop Venue</option>
            <option value="Convention Centre">Convention Centre</option>
          </select>
          <select value={minGuests} onChange={(e) => setMinGuests(e.target.value)} className="input-luxury h-10 text-xs">
            <option value="">Any Capacity</option>
            <option value="50">50+ Guests</option>
            <option value="150">150+ Guests</option>
            <option value="300">300+ Guests</option>
            <option value="500">500+ Guests</option>
            <option value="1000">1000+ Guests</option>
          </select>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-lg bg-[#087E83] hover:bg-[#06666A] text-white text-xs font-bold uppercase tracking-wider h-10 px-4"
          >
            Request Custom Quote
          </Link>
        </div>
      </div>

      {/* Live Partner Property Venues */}
      {liveVenues.length > 0 && (
        <section className="container-luxury pt-14">
          <SectionHeading
            eyebrow="Live Partner Venues"
            title="Individual halls & event spaces with seating matrix."
          />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveVenues.map((v) => {
              const imgs = parseArr(v.imagesJson);
              const cover =
                imgs[0] || getFallbackHotelImage(v.hotel?.city || 'Bhubaneswar', v.hotel?.category || 'BUSINESS_HOTEL');
              return (
                <article
                  key={String(v.id)}
                  className="bg-white border border-ivory-deep rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-[#C6A15B]/60 transition-all flex flex-col"
                >
                  <div className="relative h-44 overflow-hidden bg-ivory">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cover} alt={String(v.name)} className="h-full w-full object-cover" />
                    <span className="absolute top-3 left-3 rounded-full bg-[#142C3E]/90 text-amber-200 px-3 py-1 text-[10px] font-bold uppercase">
                      {String(v.venueType)}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="font-serif text-xl font-bold text-[#142C3E]">{String(v.name)}</h3>
                      {v.hotel && (
                        <p className="text-xs font-semibold text-[#087E83] flex items-center gap-1">
                          <Building2 className="h-3.5 w-3.5 shrink-0" />
                          {v.hotel.name} · {v.hotel.city}
                        </p>
                      )}
                      <div className="grid grid-cols-4 gap-1 text-[10px] text-center pt-1">
                        {[
                          ['Theatre', v.theatreCapacity],
                          ['Cluster', v.clusterCapacity],
                          ['Boardrm', v.boardroomCapacity],
                          ['Dining', v.diningCapacity],
                        ].map(([lbl, val]) => (
                          <div key={String(lbl)} className="rounded bg-[#FAF8F4] border border-ivory-deep py-1">
                            <span className="block text-[9px] text-muted uppercase">{String(lbl)}</span>
                            <span className="font-bold text-[#142C3E]">{val ? String(val) : '—'}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1 text-[10px] font-semibold">
                        <span className="rounded bg-ivory px-2 py-0.5 border border-ivory-deep">{String(v.locationType)}</span>
                        {v.areaSqFt ? <span className="rounded bg-ivory px-2 py-0.5 border border-ivory-deep">{String(v.areaSqFt)} sq ft</span> : null}
                        {Boolean(v.hasAc) && <span className="rounded bg-ivory px-2 py-0.5 border border-ivory-deep">AC</span>}
                        {Boolean(v.hasStage) && <span className="rounded bg-ivory px-2 py-0.5 border border-ivory-deep">Stage</span>}
                      </div>
                    </div>
                    <div className="pt-3 border-t border-ivory-deep flex items-center justify-between gap-2">
                      <div>
                        <span className="block text-[10px] uppercase text-muted">Full Day</span>
                        <span className="font-serif text-lg font-bold text-[#142C3E]">
                          {v.rentalFullDay ? formatInr(Number(v.rentalFullDay)) : 'On Request'}
                        </span>
                      </div>
                      {v.hotel?.slug && (
                        <Link
                          href={`/hotels/${v.hotel.slug}#events`}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#142C3E] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E3F58]"
                        >
                          Details <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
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

      {/* Curated Banquet Halls Directory */}
      <div className="container-luxury py-14 lg:py-16">
        <div className="mb-10">
          <SectionHeading
            eyebrow="Curated Banquet Directory"
            title="Find the right hall for your gathering."
          />
        </div>

        {banquets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {banquets.map((b) => (
              <div key={b.id} className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <span className="badge-gold mb-3">{b.spaceType.replace('_', ' ')}</span>
                  <h3 className="font-serif text-2xl text-forest">{b.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                    <MapPin className="h-3.5 w-3.5 text-gold-dark" /> {b.city}, {b.state}
                  </p>
                  <p className="mt-3 text-sm text-charcoal leading-relaxed">{b.description}</p>
                  <div className="mt-4 flex flex-wrap gap-3 text-xs text-forest font-medium">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-gold-dark" /> {b.seatingCapacity} seated / {b.floatingCapacity} floating
                    </span>
                    {b.areaSqFt && <span>{b.areaSqFt.toLocaleString('en-IN')} sq. ft.</span>}
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-ivory-deep flex items-center justify-between">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-muted">From</span>
                    <span className="font-serif text-xl font-semibold text-forest">{formatInr(b.startingPrice)}</span>
                  </div>
                  <Link href="/contact" className="btn-outline py-2 px-4 text-xs">
                    Enquire
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-ivory-deep rounded-2xl p-12 text-center">
            <Building2 className="h-10 w-10 text-muted mx-auto mb-3" />
            <h3 className="font-serif text-2xl text-forest">Banquet &amp; Event Directory</h3>
            <p className="mt-2 text-sm text-muted max-w-md mx-auto">
              Contact our events desk directly with your guest count, city, and event date for tailored hall options and corporate packages.
            </p>
            <Link href="/contact" className="btn-primary mt-5 text-xs">
              Request Event Venue Options
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
