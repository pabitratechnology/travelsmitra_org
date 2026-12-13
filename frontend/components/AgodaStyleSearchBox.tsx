'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  Building2,
  Calendar,
  ChevronDown,
  MapPin,
  Minus,
  Palmtree,
  PartyPopper,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SearchTab = 'hotels' | 'resorts' | 'weddings' | 'banquets' | 'corporate';

const TABS: { id: SearchTab; label: string; icon: typeof Building2 }[] = [
  { id: 'hotels', label: 'Hotels & Stays', icon: Building2 },
  { id: 'resorts', label: 'Beach & Resorts', icon: Palmtree },
  { id: 'weddings', label: 'Destination Weddings', icon: Sparkles },
  { id: 'banquets', label: 'Banquet Halls', icon: PartyPopper },
  { id: 'corporate', label: 'Corporate & Groups', icon: Briefcase },
];

const POPULAR_DESTINATIONS = [
  { name: 'Puri', region: 'Odisha · Beach & Temple' },
  { name: 'Bhubaneswar', region: 'Odisha · Capital & Business' },
  { name: 'Konark', region: 'Odisha · Heritage & Coast' },
  { name: 'Chilika', region: 'Odisha · Lagoon Retreat' },
  { name: 'Gopalpur', region: 'Odisha · Quiet Beach' },
  { name: 'Cuttack', region: 'Odisha · Historic City' },
  { name: 'Daringbadi', region: 'Odisha · Hill Station' },
  { name: 'Sambalpur', region: 'Odisha · Western Hub' },
  { name: 'Rourkela', region: 'Odisha · Steel City' },
  { name: 'Balasore', region: 'Odisha · Chandipur Coast' },
  { name: 'Goa', region: 'West India · Beaches & Weddings' },
  { name: 'Udaipur', region: 'Rajasthan · Palace Weddings' },
  { name: 'Jaipur', region: 'Rajasthan · Heritage Stays' },
  { name: 'Manali', region: 'Himachal · Mountain Retreat' },
  { name: 'Shimla', region: 'Himachal · Hill Escape' },
  { name: 'Munnar', region: 'Kerala · Tea Hills' },
  { name: 'Alleppey', region: 'Kerala · Backwaters' },
  { name: 'Rishikesh', region: 'Uttarakhand · Wellness & River' },
  { name: 'Varanasi', region: 'Uttar Pradesh · Heritage' },
  { name: 'Hyderabad', region: 'Telangana · City & Events' },
  { name: 'Kolkata', region: 'West Bengal · Metro & Stays' },
  { name: 'Ooty', region: 'Tamil Nadu · Nilgiri Hills' },
];

function getTodayIso() {
  return new Date().toISOString().split('T')[0];
}

export function AgodaStyleSearchBox() {
  const router = useRouter();
  const occupancyRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<SearchTab>('hotels');
  const [destination, setDestination] = useState('');
  const [destOpen, setDestOpen] = useState(false);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');

  // Exact manual + stepper counts
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [rooms, setRooms] = useState(1);
  const [eventGuests, setEventGuests] = useState(250);
  const [eventType, setEventType] = useState('Wedding');

  const [occupancyOpen, setOccupancyOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [forWork, setForWork] = useState(false);
  const [starRating, setStarRating] = useState('');
  const [category, setCategory] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const today = useMemo(() => getTodayIso(), []);
  const isEventTab = activeTab === 'weddings' || activeTab === 'banquets';

  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const diff = (new Date(checkOut).getTime() - new Date(checkIn).getTime()) / (1000 * 60 * 60 * 24);
    return diff > 0 ? Math.round(diff) : 0;
  }, [checkIn, checkOut]);

  const filteredDestinations = useMemo(() => {
    const q = destination.trim().toLowerCase();
    if (!q) return POPULAR_DESTINATIONS;
    return POPULAR_DESTINATIONS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.region.toLowerCase().includes(q),
    );
  }, [destination]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (occupancyRef.current && !occupancyRef.current.contains(e.target as Node)) {
        setOccupancyOpen(false);
      }
      if (destRef.current && !destRef.current.contains(e.target as Node)) {
        setDestOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDestOpen(false);
        setOccupancyOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setOccupancyOpen(false);

    if (activeTab === 'weddings') {
      const p = new URLSearchParams();
      if (destination.trim()) p.set('city', destination.trim());
      if (eventGuests > 0) p.set('minGuests', String(eventGuests));
      if (eventType) p.set('type', eventType);
      router.push(`/weddings${p.toString() ? `?${p.toString()}` : ''}`);
      return;
    }

    if (activeTab === 'banquets') {
      const p = new URLSearchParams();
      if (destination.trim()) p.set('city', destination.trim());
      if (eventGuests > 0) p.set('minGuests', String(eventGuests));
      router.push(`/banquets${p.toString() ? `?${p.toString()}` : ''}`);
      return;
    }

    const params = new URLSearchParams();
    if (destination.trim()) params.set('search', destination.trim());
    if (category) params.set('category', category);
    else if (activeTab === 'resorts') params.set('category', 'BEACH_RESORT');
    else if (forWork || activeTab === 'corporate') params.set('category', 'BUSINESS_HOTEL');
    if (starRating) params.set('starRating', starRating);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    params.set('guests', String(Math.max(1, adults + children)));
    params.set('rooms', String(Math.max(1, rooms)));

    router.push(`/hotels${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <div className="relative z-20 mx-auto w-full max-w-6xl min-w-0">
      {/* Overlapping Category Tabs */}
      <div className="mx-auto flex w-full sm:w-fit max-w-full overflow-x-auto no-scrollbar rounded-t-xl bg-white px-2 sm:px-3 pt-2 shadow-[0_-6px_24px_rgba(23,62,53,0.12)] border border-b-0 border-ivory-deep">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'relative flex shrink-0 items-center gap-1.5 sm:gap-2 whitespace-nowrap px-3 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-[13px] font-semibold transition-colors',
                active ? 'text-forest' : 'text-muted hover:text-forest',
              )}
            >
              <Icon className={cn('h-4 w-4', active ? 'text-gold-dark' : 'text-muted')} />
              <span>{tab.label}</span>
              {active && (
                <span className="absolute bottom-0 left-3 right-3 h-[3px] rounded-t-full bg-forest" />
              )}
            </button>
          );
        })}
      </div>

      {/* Main White Search Card */}
      <form
        onSubmit={handleSearch}
        className="w-full min-w-0 rounded-b-xl sm:rounded-xl bg-white p-4 sm:p-6 shadow-[0_20px_50px_-18px_rgba(23,62,53,0.28)] border border-ivory-deep space-y-4"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end">
          {/* Destination input with custom branded dropdown */}
          <div className="lg:col-span-4 min-w-0 relative" ref={destRef}>
            <label
              htmlFor="tm-search-dest"
              className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5"
            >
              {activeTab === 'weddings'
                ? 'Wedding Destination or Venue'
                : activeTab === 'banquets'
                  ? 'City or Banquet Hall'
                  : 'Enter a destination or property'}
            </label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-forest absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="tm-search-dest"
                type="text"
                autoComplete="off"
                value={destination}
                onFocus={() => setDestOpen(true)}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setDestOpen(true);
                }}
                placeholder={
                  activeTab === 'weddings'
                    ? 'Puri, Goa, Udaipur, Chilika...'
                    : activeTab === 'banquets'
                      ? 'Bhubaneswar, Puri, Cuttack...'
                      : 'Puri, Bhubaneswar, Konark, Chilika, Goa...'
                }
                className="w-full h-12 rounded-lg border border-ivory-deep bg-ivory/40 pl-10 pr-10 text-sm font-medium text-charcoal placeholder:text-muted focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/15 transition-all"
              />
              {destination ? (
                <button
                  type="button"
                  onClick={() => {
                    setDestination('');
                    setDestOpen(true);
                  }}
                  aria-label="Clear destination"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-forest p-1"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setDestOpen((v) => !v)}
                  aria-label="Toggle destinations list"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-forest p-1"
                >
                  <ChevronDown className={cn('h-4 w-4 transition-transform', destOpen && 'rotate-180 text-gold-dark')} />
                </button>
              )}
            </div>

            {destOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 rounded-2xl bg-white border border-ivory-deep shadow-[0_20px_50px_-12px_rgba(20,44,62,0.28)] z-50 overflow-hidden">
                <div className="px-3.5 py-2 bg-[#FAF8F4] border-b border-ivory-deep text-[10px] font-bold uppercase tracking-wider text-muted flex items-center justify-between">
                  <span>{destination.trim() ? 'Matching Destinations' : 'Popular Destinations'}</span>
                  <span>{filteredDestinations.length} places</span>
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {filteredDestinations.length > 0 ? (
                    filteredDestinations.map((d) => (
                      <button
                        key={d.name}
                        type="button"
                        onClick={() => {
                          setDestination(d.name);
                          setDestOpen(false);
                        }}
                        className={cn(
                          'w-full px-3.5 py-2.5 text-left flex items-center gap-3 hover:bg-ivory transition-colors',
                          destination.toLowerCase() === d.name.toLowerCase() && 'bg-[#F0FAF9]',
                        )}
                      >
                        <span className="h-8 w-8 rounded-lg bg-forest/10 text-forest flex items-center justify-center shrink-0">
                          <MapPin className="h-4 w-4 text-gold-dark" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-[#142C3E] truncate">{d.name}</span>
                          <span className="block text-[11px] text-muted truncate">{d.region}</span>
                        </span>
                      </button>
                    ))
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDestOpen(false)}
                      className="w-full px-4 py-3 text-left text-xs text-charcoal hover:bg-ivory flex items-center gap-2"
                    >
                      <Search className="h-4 w-4 text-gold-dark shrink-0" />
                      <span>
                        Search custom location or hotel: <strong className="text-forest">&ldquo;{destination}&rdquo;</strong>
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-2.5 min-w-0">
            <div>
              <label
                htmlFor="tm-checkin"
                className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5"
              >
                {isEventTab ? 'Event Date' : 'Check-in'}
              </label>
              <div className="relative">
                <Calendar className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="tm-checkin"
                  type="date"
                  min={today}
                  value={checkIn}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCheckIn(next);
                    if (checkOut && next && checkOut < next) setCheckOut('');
                  }}
                  className="w-full h-12 rounded-lg border border-ivory-deep bg-ivory/40 pl-9 pr-2 text-xs sm:text-sm font-medium text-charcoal focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/15"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="tm-checkout"
                className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5"
              >
                <span>{isEventTab ? 'End Date' : 'Check-out'}</span>
                {nights > 0 && (
                  <span className="text-[10px] font-bold text-[#087E83] normal-case">
                    {nights} {nights === 1 ? 'night' : 'nights'}
                  </span>
                )}
              </label>
              <div className="relative">
                <Calendar className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="tm-checkout"
                  type="date"
                  min={checkIn || today}
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full h-12 rounded-lg border border-ivory-deep bg-ivory/40 pl-9 pr-2 text-xs sm:text-sm font-medium text-charcoal focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/15"
                />
              </div>
            </div>
          </div>

          {/* Guests / Occupancy with Manual Entry */}
          <div className="lg:col-span-4 min-w-0 relative" ref={occupancyRef}>
            {isEventTab ? (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="tm-event-guests"
                    className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5"
                  >
                    Expected Guests
                  </label>
                  <div className="relative">
                    <Users className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="tm-event-guests"
                      type="number"
                      min={10}
                      max={10000}
                      value={eventGuests}
                      onChange={(e) => setEventGuests(Math.max(0, parseInt(e.target.value || '0', 10)))}
                      placeholder="e.g. 250"
                      className="w-full h-12 rounded-lg border border-ivory-deep bg-ivory/40 pl-9 pr-3 text-sm font-semibold text-charcoal focus:border-forest focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest/15"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="tm-event-type"
                    className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5"
                  >
                    Event Type
                  </label>
                  <select
                    id="tm-event-type"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full h-12 rounded-lg border border-ivory-deep bg-ivory/40 px-3 text-xs sm:text-sm font-medium text-charcoal focus:border-forest focus:bg-white focus:outline-none"
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Reception">Reception</option>
                    <option value="Engagement">Engagement</option>
                    <option value="Haldi & Mehendi">Haldi &amp; Mehendi</option>
                    <option value="Sangeet">Sangeet Night</option>
                    <option value="Corporate">Corporate / MICE</option>
                    <option value="Birthday">Birthday / Party</option>
                  </select>
                </div>
              </div>
            ) : (
              <>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-muted mb-1.5">
                  Occupancy &amp; Rooms (Click or Type)
                </label>
                <button
                  type="button"
                  onClick={() => setOccupancyOpen((v) => !v)}
                  className={cn(
                    'w-full h-12 rounded-lg border bg-ivory/40 px-3.5 text-left text-xs sm:text-sm font-semibold text-charcoal flex items-center justify-between gap-2 transition-all',
                    occupancyOpen ? 'border-forest bg-white ring-2 ring-forest/15' : 'border-ivory-deep hover:border-forest/40',
                  )}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <Users className="h-4 w-4 text-forest shrink-0" />
                    {adults} {adults === 1 ? 'Adult' : 'Adults'} · {children} {children === 1 ? 'Child' : 'Children'} · {rooms} {rooms === 1 ? 'Room' : 'Rooms'}
                  </span>
                  <ChevronDown className={cn('h-4 w-4 text-muted shrink-0 transition-transform', occupancyOpen && 'rotate-180')} />
                </button>

                {occupancyOpen && (
                  <div className="absolute right-0 top-full mt-2 w-full sm:w-80 rounded-2xl bg-white border border-ivory-deep shadow-2xl p-4 z-50 space-y-3.5">
                    {[
                      { label: 'Adults', sub: 'Ages 13+', val: adults, set: setAdults, min: 1, max: 100 },
                      { label: 'Children', sub: 'Ages 0–12', val: children, set: setChildren, min: 0, max: 50 },
                      { label: 'Rooms', sub: 'Manual entry allowed', val: rooms, set: setRooms, min: 1, max: 200 },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-bold text-forest">{row.label}</p>
                          <p className="text-[10px] text-muted">{row.sub}</p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => row.set((v) => Math.max(row.min, v - 1))}
                            className="h-8 w-8 rounded-full border border-ivory-deep flex items-center justify-center text-forest hover:border-gold"
                            aria-label={`Decrease ${row.label}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <input
                            type="number"
                            min={row.min}
                            max={row.max}
                            value={row.val}
                            onChange={(e) => {
                              const parsed = parseInt(e.target.value, 10);
                              row.set(Number.isNaN(parsed) ? row.min : Math.min(row.max, Math.max(row.min, parsed)));
                            }}
                            className="w-12 h-8 rounded-md border border-ivory-deep text-center text-xs font-bold text-forest focus:border-forest focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => row.set((v) => Math.min(row.max, v + 1))}
                            className="h-8 w-8 rounded-full border border-ivory-deep flex items-center justify-center text-forest hover:border-gold"
                            aria-label={`Increase ${row.label}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <div className="pt-2 border-t border-ivory-deep flex justify-end">
                      <button
                        type="button"
                        onClick={() => setOccupancyOpen(false)}
                        className="rounded-lg bg-forest px-4 py-1.5 text-xs font-bold text-white"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Popular Destination Quick Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px]">
          <span className="text-muted font-semibold shrink-0 mr-1">Popular:</span>
          {['Puri', 'Bhubaneswar', 'Konark', 'Chilika', 'Gopalpur', 'Goa', 'Udaipur'].map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setDestination(city)}
              className={cn(
                'shrink-0 rounded-full border px-2.5 py-1 font-semibold transition-colors',
                destination.toLowerCase() === city.toLowerCase()
                  ? 'bg-forest text-white border-forest'
                  : 'bg-ivory/60 text-charcoal border-ivory-deep hover:border-gold',
              )}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Optional Extra Filters Row */}
        {showFilters && !isEventTab && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-ivory-deep">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1">
                Property Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 rounded-lg border border-ivory-deep bg-ivory/40 px-3 text-xs font-medium text-charcoal focus:border-forest focus:bg-white focus:outline-none"
              >
                <option value="">All Categories</option>
                <option value="LUXURY_HOTEL">Luxury Hotel</option>
                <option value="LUXURY_RESORT">Luxury Resort</option>
                <option value="BEACH_RESORT">Beach Resort</option>
                <option value="HERITAGE_HOTEL">Heritage Hotel</option>
                <option value="BOUTIQUE_HOTEL">Boutique Hotel</option>
                <option value="FAMILY_HOTEL">Family Hotel</option>
                <option value="BUSINESS_HOTEL">Business Hotel</option>
                <option value="BUDGET_HOTEL">Budget Hotel</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1">
                Star Rating
              </label>
              <select
                value={starRating}
                onChange={(e) => setStarRating(e.target.value)}
                className="w-full h-10 rounded-lg border border-ivory-deep bg-ivory/40 px-3 text-xs font-medium text-charcoal focus:border-forest focus:bg-white focus:outline-none"
              >
                <option value="">Any Star Rating</option>
                <option value="5">5 Star</option>
                <option value="4">4 Star &amp; Above</option>
                <option value="3">3 Star &amp; Above</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-muted mb-1">
                Max Budget Per Night (₹)
              </label>
              <input
                type="number"
                min={500}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Enter max ₹ (e.g. 5000)"
                className="w-full h-10 rounded-lg border border-ivory-deep bg-ivory/40 px-3 text-xs font-medium text-charcoal focus:border-forest focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Bottom row: Corporate work checkbox + More Filters + Search button */}
        <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-forest cursor-pointer">
                <input
                  type="checkbox"
                  checked={forWork}
                  onChange={(e) => setForWork(e.target.checked)}
                  className="accent-forest h-4 w-4 rounded"
                />
                I&apos;m travelling for work / corporate booking
              </label>
              {!isEventTab && (
                <button
                  type="button"
                  onClick={() => setShowFilters((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#087E83] hover:underline"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  {showFilters ? 'Hide Extra Filters' : 'Budget, Category & Star Filters'}
                </button>
              )}
            </div>
            <p className="text-[11px] text-muted">
              Enquiry-led reservations — we verify real-time availability directly with every property before confirmation.
            </p>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto min-w-[210px] h-12 inline-flex items-center justify-center gap-2 rounded-lg bg-forest px-8 text-sm font-bold uppercase tracking-widest text-white shadow-md transition-all hover:bg-forest-light hover:shadow-lg active:scale-[0.99]"
          >
            <Search className="h-4 w-4 text-gold" />
            {isEventTab ? 'Find Venues' : 'Search'}
          </button>
        </div>
      </form>
    </div>
  );
}
