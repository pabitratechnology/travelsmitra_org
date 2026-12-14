'use client';

import { Suspense, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { catalogService } from '@/services/catalog.service';
import { HotelCard } from '@/components/HotelCard';
import { SectionHeading } from '@/components/SectionHeading';
import { cn } from '@/lib/utils';

const PER_PAGE_OPTIONS = [30, 45, 60, 90] as const;

const PRICE_PRESETS = [
  { label: 'All Prices', value: '' },
  { label: 'Under ₹2,000', value: '2000' },
  { label: 'Under ₹5,000', value: '5000' },
  { label: 'Under ₹10,000', value: '10000' },
];

const CATEGORY_LABELS_LOCAL: Record<string, string> = {
  LUXURY_HOTEL: 'Luxury Hotel',
  LUXURY_RESORT: 'Luxury Resort',
  BEACH_RESORT: 'Beach Resort',
  HERITAGE_HOTEL: 'Heritage Hotel',
  WEDDING_RESORT: 'Wedding Resort',
  FAMILY_HOTEL: 'Family Hotel',
  BUDGET_HOTEL: 'Budget Hotel',
  BUSINESS_HOTEL: 'Business Hotel',
};

function getPageNumbers(current: number, total: number): Array<number | '...'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: Array<number | '...'> = [1];
  if (current > 3) pages.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push('...');
  pages.push(total);
  return pages;
}

function HotelsCatalogInner() {
  const searchParams = useSearchParams();
  const topRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [starRating, setStarRating] = useState<string>('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [weddingOnly, setWeddingOnly] = useState(false);
  const [sort, setSort] = useState('featured');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<number>(30);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const { data, isLoading, isFetching, isError, error } = useQuery({
    queryKey: [
      'hotels',
      search,
      destination,
      category,
      starRating,
      minPrice,
      maxPrice,
      weddingOnly,
      sort,
      page,
      limit,
    ],
    queryFn: () =>
      catalogService.getHotels({
        search: search || undefined,
        destination: destination || undefined,
        category: category || undefined,
        starRating: starRating ? Number(starRating) : undefined,
        minPrice: minPrice ? Number(minPrice) : undefined,
        maxPrice: maxPrice ? Number(maxPrice) : undefined,
        weddingOnly,
        sort,
        page,
        limit,
      }),
    placeholderData: keepPreviousData,
  });

  const { data: destinationsRes } = useQuery({
    queryKey: ['destinations'],
    queryFn: () => catalogService.getDestinations(),
  });

  const hotels = data?.data || [];
  const meta = data?.meta;

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ key: string; label: string; clear: () => void }> = [];
    if (search) chips.push({ key: 'search', label: `"${search}"`, clear: () => { setSearch(''); setPage(1); } });
    if (destination) chips.push({ key: 'dest', label: `City: ${destination}`, clear: () => { setDestination(''); setPage(1); } });
    if (category) chips.push({ key: 'cat', label: CATEGORY_LABELS_LOCAL[category] || category, clear: () => { setCategory(''); setPage(1); } });
    if (starRating) chips.push({ key: 'star', label: `${starRating}★ & above`, clear: () => { setStarRating(''); setPage(1); } });
    if (minPrice) chips.push({ key: 'min', label: `Min ₹${Number(minPrice).toLocaleString('en-IN')}`, clear: () => { setMinPrice(''); setPage(1); } });
    if (maxPrice) chips.push({ key: 'max', label: `Max ₹${Number(maxPrice).toLocaleString('en-IN')}`, clear: () => { setMaxPrice(''); setPage(1); } });
    if (weddingOnly) chips.push({ key: 'wed', label: 'Wedding Ready', clear: () => { setWeddingOnly(false); setPage(1); } });
    return chips;
  }, [search, destination, category, starRating, minPrice, maxPrice, weddingOnly]);

  const resetFilters = () => {
    setSearch('');
    setDestination('');
    setCategory('');
    setStarRating('');
    setMinPrice('');
    setMaxPrice('');
    setWeddingOnly(false);
    setSort('featured');
    setPage(1);
  };

  const goToPage = (nextPage: number) => {
    setPage(nextPage);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const startItem = meta && meta.total > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const endItem = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  return (
    <div ref={topRef} className="container-luxury py-8 sm:py-12 lg:py-16 scroll-mt-24">
      <div className="mb-6 sm:mb-8">
        <SectionHeading
          eyebrow="Curated Portfolio"
          title="Hotels, resorts & heritage retreats."
          description="Browse verified properties across Odisha and India. Submit an enquiry for live availability checks and negotiated tariffs."
        />
      </div>

      {/* Mobile compact search + filter toggle bar */}
      <div className="sm:hidden flex items-center gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search hotel or city..."
            className="input-luxury pl-9 py-2.5 text-xs"
          />
        </div>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen((v) => !v)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-bold shrink-0 transition-colors',
            mobileFiltersOpen || activeFilterChips.length > 0
              ? 'bg-forest text-white border-forest'
              : 'bg-white text-forest border-ivory-deep',
          )}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
          {activeFilterChips.length > 0 && (
            <span className="rounded-full bg-amber-300 text-forest-dark px-1.5 py-0 text-[10px] font-bold">
              {activeFilterChips.length}
            </span>
          )}
        </button>
      </div>

      {/* Filters bar — collapsible on mobile, always visible on desktop */}
      <div
        className={cn(
          'bg-white border border-ivory-deep rounded-xl p-4 sm:p-5 mb-6 shadow-card',
          mobileFiltersOpen ? 'block' : 'hidden sm:block',
        )}
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-forest">
            <SlidersHorizontal className="h-4 w-4 text-gold-dark" /> Filter &amp; Sort Properties
          </div>
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className="sm:hidden text-xs font-bold text-muted"
          >
            Done
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="hidden sm:block lg:col-span-2 relative">
            <Search className="h-4 w-4 text-muted absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search hotel name, city or state..."
              className="input-luxury pl-9"
            />
          </div>

          <select
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              setPage(1);
            }}
            className="input-luxury"
          >
            <option value="">All Destinations</option>
            {(destinationsRes?.data || []).map((d) => (
              <option key={d.id} value={d.slug}>
                {d.name}, {d.state}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="input-luxury"
          >
            <option value="">All Categories</option>
            <option value="LUXURY_HOTEL">Luxury Hotel</option>
            <option value="LUXURY_RESORT">Luxury Resort</option>
            <option value="BEACH_RESORT">Beach Resort</option>
            <option value="HERITAGE_HOTEL">Heritage Hotel</option>
            <option value="WEDDING_RESORT">Wedding Resort</option>
            <option value="BUSINESS_HOTEL">Business Hotel</option>
            <option value="FAMILY_HOTEL">Family Hotel</option>
            <option value="BUDGET_HOTEL">Budget Hotel</option>
          </select>

          <select
            value={starRating}
            onChange={(e) => {
              setStarRating(e.target.value);
              setPage(1);
            }}
            className="input-luxury"
          >
            <option value="">Any Star Rating</option>
            <option value="5">5 Star Only</option>
            <option value="4">4 Star &amp; Above</option>
            <option value="3">3 Star &amp; Above</option>
          </select>

          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="input-luxury"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Highest Rated</option>
            <option value="newest">Newest Added</option>
          </select>
        </div>

        {/* Second row: price presets, custom min/max, wedding-only, reset */}
        <div className="mt-4 pt-3.5 border-t border-ivory-deep/70 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {PRICE_PRESETS.map((preset) => {
              const active = maxPrice === preset.value && minPrice === '';
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setMinPrice('');
                    setMaxPrice(preset.value);
                    setPage(1);
                  }}
                  className={cn(
                    'rounded-full px-3 py-1 text-[11px] font-bold border transition-colors',
                    active
                      ? 'bg-forest text-white border-forest'
                      : 'bg-ivory text-charcoal border-ivory-deep hover:border-gold',
                  )}
                >
                  {preset.label}
                </button>
              );
            })}

            <div className="inline-flex items-center gap-1.5 text-xs text-muted pl-1">
              <span>₹</span>
              <input
                type="number"
                min={0}
                step={500}
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Min"
                className="w-20 rounded-md border border-ivory-deep px-2 py-1 text-xs text-charcoal"
              />
              <span>–</span>
              <input
                type="number"
                min={0}
                step={500}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                placeholder="Max"
                className="w-20 rounded-md border border-ivory-deep px-2 py-1 text-xs text-charcoal"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-charcoal cursor-pointer ml-1">
              <input
                type="checkbox"
                checked={weddingOnly}
                onChange={(e) => {
                  setWeddingOnly(e.target.checked);
                  setPage(1);
                }}
                className="accent-forest h-4 w-4"
              />
              Wedding-Ready Only
            </label>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-bold uppercase tracking-wider text-forest hover:text-gold-dark self-start lg:self-auto"
          >
            Reset All
          </button>
        </div>
      </div>

      {/* Active filter chips */}
      {activeFilterChips.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {activeFilterChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1 rounded-full bg-forest/10 border border-forest/20 px-3 py-1 text-[11px] font-bold text-forest hover:bg-forest hover:text-white transition-colors"
            >
              {chip.label} <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={resetFilters}
            className="text-[11px] font-bold text-gold-dark hover:underline ml-1"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Results summary & per-page selector (minimum 30 per page) */}
      {meta && !isLoading && !isError && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <p>
            Showing <strong className="text-forest">{startItem}–{endItem}</strong> of{' '}
            <strong className="text-forest">{meta.total}</strong> properties
            {isFetching && (
              <span className="ml-2 inline-flex items-center gap-1 text-[11px] font-semibold text-gold-dark">
                <Loader2 className="h-3 w-3 animate-spin" /> Updating...
              </span>
            )}
          </p>
          <div className="inline-flex items-center gap-2">
            <label htmlFor="tm-per-page" className="font-medium text-charcoal">
              Per page:
            </label>
            <select
              id="tm-per-page"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
              className="rounded-md border border-ivory-deep bg-white px-2.5 py-1 text-xs font-bold text-forest focus:border-gold focus:outline-none"
            >
              {PER_PAGE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt} hotels
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Results */}
      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center text-muted gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-forest" />
          <p className="text-sm">Loading curated properties...</p>
        </div>
      ) : isError ? (
        <div className="bg-white border border-ivory-deep rounded-xl p-10 text-center max-w-xl mx-auto">
          <Building2 className="h-10 w-10 text-gold-dark mx-auto mb-3" />
          <h3 className="font-serif text-2xl text-forest">Unable to Reach Property API</h3>
          <p className="mt-2 text-sm text-muted">
            {(error as Error)?.message || 'Start the Hotel Travel Mitra backend API to load live property inventory.'}
          </p>
        </div>
      ) : hotels.length === 0 ? (
        <div className="bg-white border border-ivory-deep rounded-xl p-12 text-center">
          <Building2 className="h-10 w-10 text-muted mx-auto mb-3" />
          <h3 className="font-serif text-2xl text-forest">No matching properties found</h3>
          <p className="mt-2 text-sm text-muted">Try adjusting your filters or clearing your search term.</p>
          <button type="button" onClick={resetFilters} className="btn-outline mt-5 text-xs">
            Show All Hotels
          </button>
        </div>
      ) : (
        <>
          {/* Flipkart-style 3 properties per row on mobile, 2 on tablet, 3 on desktop */}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {hotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>

          {/* Advanced Numbered Pagination */}
          {meta && meta.totalPages > 1 && (
            <nav
              aria-label="Hotels pagination"
              className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-ivory-deep pt-6"
            >
              <p className="text-xs text-muted">
                Page <strong className="text-forest">{meta.page}</strong> of{' '}
                <strong className="text-forest">{meta.totalPages}</strong> ({meta.total} properties)
              </p>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => goToPage(1)}
                  aria-label="First page"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ivory-deep bg-white text-forest hover:border-gold disabled:opacity-35 disabled:pointer-events-none"
                >
                  <ChevronsLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => goToPage(page - 1)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-ivory-deep bg-white px-3 text-xs font-bold text-forest hover:border-gold disabled:opacity-35 disabled:pointer-events-none"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Prev</span>
                </button>

                {getPageNumbers(meta.page, meta.totalPages).map((num, idx) =>
                  num === '...' ? (
                    <span key={`dots-${idx}`} className="px-1.5 text-xs text-muted">
                      …
                    </span>
                  ) : (
                    <button
                      key={num}
                      type="button"
                      onClick={() => goToPage(num)}
                      aria-current={num === meta.page ? 'page' : undefined}
                      className={cn(
                        'h-9 min-w-[36px] rounded-lg px-2.5 text-xs font-bold border transition-colors',
                        num === meta.page
                          ? 'bg-forest text-white border-forest shadow-sm'
                          : 'bg-white text-charcoal border-ivory-deep hover:border-gold hover:text-forest',
                      )}
                    >
                      {num}
                    </button>
                  ),
                )}

                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => goToPage(page + 1)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-ivory-deep bg-white px-3 text-xs font-bold text-forest hover:border-gold disabled:opacity-35 disabled:pointer-events-none"
                >
                  <span className="hidden sm:inline">Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={page >= meta.totalPages}
                  onClick={() => goToPage(meta.totalPages)}
                  aria-label="Last page"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ivory-deep bg-white text-forest hover:border-gold disabled:opacity-35 disabled:pointer-events-none"
                >
                  <ChevronsRight className="h-4 w-4" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default function HotelsPage() {
  return (
    <Suspense
      fallback={
        <div className="container-luxury py-24 text-center text-muted text-sm">
          Loading hotel discovery...
        </div>
      }
    >
      <HotelsCatalogInner />
    </Suspense>
  );
}
