import Link from 'next/link';
import { MapPin, Star, Sparkles, ArrowRight } from 'lucide-react';
import { CATEGORY_LABELS, formatInr, hasNumericTariff } from '@/lib/utils';
import type { HotelSummary } from '@/types';

export function getFallbackHotelImage(city?: string, category?: string): string {
  const c = (city || '').toLowerCase();
  if (c.includes('puri')) return '/images/dest-puri.jpg';
  if (c.includes('bhubaneswar')) return '/images/dest-bhubaneswar.jpg';
  if (c.includes('chilika')) return '/images/dest-chilika.jpg';
  if (c.includes('konark')) return '/images/dest-konark.jpg';
  if (c.includes('goa')) return '/images/dest-goa.jpg';
  if (category === 'WEDDING_RESORT') return '/images/wedding-beach.jpg';
  if (category === 'BEACH_RESORT') return '/images/hero-resort.jpg';
  return '/images/luxury-suite.jpg';
}

export function HotelCard({ hotel }: { hotel: HotelSummary }) {
  const coverUrl =
    hotel.images?.[0]?.url || getFallbackHotelImage(hotel.city, hotel.category);

  return (
    <article className="card-luxury group relative overflow-hidden flex flex-col rounded-lg sm:rounded-xl hover:shadow-luxury hover:border-gold/60 transition-all">
      {/* Entire card clickable on mobile for Flipkart-style quick tap */}
      <Link
        href={`/hotels/${hotel.slug}`}
        aria-label={`View ${hotel.name}`}
        className="sm:hidden absolute inset-0 z-10"
      />

      <div className="relative h-24 sm:h-56 bg-forest overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={coverUrl}
          alt={hotel.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15 pointer-events-none" />

        {/* Mobile compact star pill */}
        <span className="sm:hidden absolute top-1.5 right-1.5 inline-flex items-center gap-0.5 rounded bg-forest-dark/90 px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm">
          {hotel.starRating}
          <Star className="h-2.5 w-2.5 fill-amber-300 text-amber-300" />
        </span>

        {/* Desktop category & wedding badges */}
        <div className="hidden sm:flex absolute top-3 left-3 flex-wrap gap-1.5">
          <span className="bg-forest/90 text-ivory text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-md backdrop-blur-sm">
            {CATEGORY_LABELS[hotel.category] || hotel.category}
          </span>
          {hotel.hasWeddingFacilities && (
            <span className="bg-gold text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-md flex items-center gap-1 shadow-sm">
              <Sparkles className="h-3 w-3" /> Wedding Ready
            </span>
          )}
        </div>
      </div>

      <div className="p-2 sm:p-5 flex-1 flex flex-col">
        {/* Desktop location + star row */}
        <div className="hidden sm:flex items-center justify-between gap-2 text-xs text-muted mb-2">
          <span className="inline-flex items-center gap-1 font-medium text-charcoal">
            <MapPin className="h-3.5 w-3.5 text-gold-dark" />
            {hotel.city}, {hotel.state}
          </span>
          <span className="inline-flex items-center gap-1 bg-ivory px-2 py-0.5 rounded-md text-gold-dark font-semibold border border-ivory-deep">
            <Star className="h-3 w-3 fill-gold text-gold" />
            {hotel.starRating} Star
          </span>
        </div>

        {/* Title — compact 2-line clamp on mobile */}
        <h3 className="font-sans sm:font-serif text-[11px] leading-[1.25] sm:text-xl font-bold sm:font-semibold text-forest group-hover:text-forest-light transition-colors line-clamp-2">
          <Link href={`/hotels/${hotel.slug}`}>{hotel.name}</Link>
        </h3>

        {/* Mobile compact city */}
        <p className="sm:hidden mt-0.5 text-[9.5px] text-muted truncate">
          {hotel.city}
        </p>

        {/* Desktop description */}
        <p className="hidden sm:block mt-1.5 text-xs sm:text-sm text-muted line-clamp-2 leading-relaxed">
          {hotel.tagline || hotel.description}
        </p>

        {/* Desktop facilities */}
        {hotel.facilities && hotel.facilities.length > 0 && (
          <div className="hidden sm:flex mt-3.5 flex-wrap gap-1.5">
            {hotel.facilities.slice(0, 3).map((f) => (
              <span
                key={f.id}
                className="text-[11px] bg-ivory text-charcoal px-2 py-0.5 rounded-md border border-ivory-deep"
              >
                {f.name}
              </span>
            ))}
          </div>
        )}

        {/* Mobile price footer */}
        <div className="sm:hidden mt-auto pt-1.5">
          <span className="block text-[11px] font-bold text-forest leading-tight">
            {formatInr(hotel.startingPrice)}
          </span>
          <span className="block text-[8.5px] text-muted">
            {hasNumericTariff(hotel.startingPrice) ? 'per night · varies' : 'varies by dates'}
          </span>
        </div>

        {/* Desktop price + view button footer */}
        <div className="hidden sm:flex mt-auto pt-4 border-t border-ivory-deep/70 items-end justify-between gap-3">
          <div>
            <span className="block text-[10px] uppercase tracking-widest text-muted">
              Indicative tariff from
            </span>
            <span className="font-serif text-2xl font-semibold text-forest">
              {formatInr(hotel.startingPrice)}
            </span>
            <span className="text-xs text-muted">
              {hasNumericTariff(hotel.startingPrice) ? ' / night' : ''}
            </span>
            <span className="block text-[10px] text-muted mt-0.5">
              Varies by season &amp; occupancy
            </span>
          </div>
          <Link
            href={`/hotels/${hotel.slug}`}
            className="inline-flex items-center gap-1 rounded-lg bg-forest/5 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-forest hover:bg-forest hover:text-white transition-colors"
          >
            View <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
