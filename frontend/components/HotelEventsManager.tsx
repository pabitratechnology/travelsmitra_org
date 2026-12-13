'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Briefcase,
  Building2,
  CalendarHeart,
  CheckCircle2,
  Loader2,
  Package,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { dashboardService } from '@/services/catalog.service';
import { cn, formatInr } from '@/lib/utils';

type SubTab = 'availability' | 'venues' | 'services' | 'catering' | 'corporate';

const EVENT_CATEGORIES = [
  'Weddings Available',
  'Destination Weddings',
  'Engagement Ceremonies',
  'Reception Parties',
  'Birthday Celebrations',
  'Anniversary Celebrations',
  'Corporate Events',
  'Conferences & Meetings',
  'Social Gatherings',
  'Private Parties',
  'Cultural Events',
  'Religious Functions',
  'Exhibition & Trade Shows',
  'Product Launches',
  'Award Ceremonies',
];

const VENUE_TYPES = [
  'Indoor Banquet Hall',
  'Outdoor Wedding Lawn',
  'Rooftop Venue',
  'Poolside Venue',
  'Beachside Venue',
  'Garden Venue',
  'Ballroom',
  'Convention Centre',
  'Conference Hall',
  'Open-Air Amphitheatre',
  'Private Dining Hall',
  'Farmhouse Venue',
  'Heritage Courtyard',
];

const WEDDING_SERVICES = [
  'Wedding Mandap',
  'Bridal Entry Setup',
  'Groom Entry Setup',
  'Reception Stage',
  'Floral Decoration',
  'Theme Decoration',
  'Lighting Decoration',
  'Sound System',
  'LED Wall',
  'Dance Floor',
  'Fireworks (with permission)',
  'Photography & Videography',
  'Live Music / DJ',
  'Wedding Planner',
  'Guest Welcome Desk',
];

const CEREMONIES = [
  'Haldi',
  'Mehendi',
  'Sangeet',
  'Engagement',
  'Wedding Ceremony',
  'Reception',
  'Cocktail Party',
  'Bridal Shower',
  'Bachelor / Bachelorette Party',
];

const GUEST_ACCOMMODATION = [
  'Bridal Suite',
  'Groom Suite',
  'VIP Rooms',
  'Guest Accommodation',
  'Family Rooms',
  'Guest Transportation',
  'Airport Pickup',
  'Welcome Hampers',
];

const CATERING_OPTIONS = [
  'In-house Catering',
  'External Catering Allowed',
  'Vegetarian Menu',
  'Non-Vegetarian Menu',
  'Jain Food',
  'Vegan Food',
  'Odia Cuisine',
  'North Indian Cuisine',
  'South Indian Cuisine',
  'Continental Cuisine',
  'Chinese Cuisine',
  'Live Food Counters',
  'Buffet Arrangement',
  'Plated Dining',
  'Tea & Snacks',
  'Welcome Drinks',
];

const CORPORATE_SPACES = [
  'Conference Hall',
  'Meeting Room',
  'Boardroom',
  'Training Room',
  'Auditorium',
  'Exhibition Hall',
  'Business Lounge',
  'Seminar Hall',
  'Workshop Space',
];

const CORPORATE_TECH = [
  'Projector',
  'LED Display',
  'Conference Microphone',
  'Video Conferencing',
  'High-Speed Wi-Fi',
  'Podium',
  'Whiteboard',
  'Sound System',
  'Recording Facilities',
  'Live Streaming',
];

const SOCIAL_EVENTS = [
  'Birthday Parties',
  "Kids' Birthday Parties",
  'Anniversary Parties',
  'Private Dining',
  'Family Gatherings',
  'Reunion Parties',
  'Cultural Programs',
  'Festival Celebrations',
  'Private Celebrations',
  'Entertainment Events',
];

function safeParseArr(raw: unknown): string[] {
  if (Array.isArray(raw)) return raw.map(String);
  if (typeof raw !== 'string') return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function safeParseObj(raw: unknown): Record<string, string> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) return raw as Record<string, string>;
  if (typeof raw !== 'string') return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function ChipGroup({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (item: string) => void;
}) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-wider text-forest">{title}</p>
        <span className="text-[10px] font-semibold text-muted">{selected.length} selected</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = selected.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onToggle(opt)}
              className={cn(
                'rounded-full px-3 py-1.5 text-[11px] font-semibold border transition-all',
                active
                  ? 'bg-[#142C3E] text-amber-200 border-[#142C3E] shadow-sm'
                  : 'bg-white text-charcoal border-ivory-deep hover:border-gold',
              )}
            >
              {active ? '✓ ' : '+ '}
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function HotelEventsManager({ hotelId }: { hotelId: string }) {
  const qc = useQueryClient();
  const [subTab, setSubTab] = useState<SubTab>('availability');
  const [feedback, setFeedback] = useState<string | null>(null);

  const { data: res, isLoading } = useQuery({
    queryKey: ['hotel-events', hotelId],
    queryFn: () => dashboardService.getHotelEvents(hotelId),
    enabled: Boolean(hotelId),
  });

  const [eventCategories, setEventCategories] = useState<string[]>([]);
  const [venueTypes, setVenueTypes] = useState<string[]>([]);
  const [weddingServices, setWeddingServices] = useState<string[]>([]);
  const [ceremonies, setCeremonies] = useState<string[]>([]);
  const [guestAccommodation, setGuestAccommodation] = useState<string[]>([]);
  const [cateringOptions, setCateringOptions] = useState<string[]>([]);
  const [cateringPricing, setCateringPricing] = useState<Record<string, string>>({});
  const [corporateSpaces, setCorporateSpaces] = useState<string[]>([]);
  const [corporateTech, setCorporateTech] = useState<string[]>([]);
  const [corporatePricing, setCorporatePricing] = useState<Record<string, string>>({});
  const [socialEvents, setSocialEvents] = useState<string[]>([]);
  const [notes, setNotes] = useState('');

  // New Venue form
  const [vName, setVName] = useState('');
  const [vType, setVType] = useState('Outdoor Wedding Lawn');
  const [vLoc, setVLoc] = useState('OUTDOOR');
  const [vDesc, setVDesc] = useState('');
  const [vArea, setVArea] = useState('');
  const [vMin, setVMin] = useState('');
  const [vMax, setVMax] = useState('');
  const [vFloat, setVFloat] = useState('');
  const [vTheatre, setVTheatre] = useState('');
  const [vCluster, setVCluster] = useState('');
  const [vClassroom, setVClassroom] = useState('');
  const [vBoardroom, setVBoardroom] = useState('');
  const [vUShape, setVUShape] = useState('');
  const [vDining, setVDining] = useState('');
  const [vStage, setVStage] = useState(true);
  const [vDecor, setVDecor] = useState(true);
  const [vAc, setVAc] = useState(false);
  const [vParking, setVParking] = useState('');
  const [vHalfDay, setVHalfDay] = useState('');
  const [vFullDay, setVFullDay] = useState('');
  const [vImg, setVImg] = useState('');

  // New Package form
  const [pName, setPName] = useState('');
  const [pTier, setPTier] = useState('GOLD');
  const [pDesc, setPDesc] = useState('');
  const [pPerGuest, setPPerGuest] = useState('');
  const [pRental, setPRental] = useState('');
  const [pMinGuests, setPMinGuests] = useState('');
  const [pInclusions, setPInclusions] = useState('');
  const [pAdvance, setPAdvance] = useState('');
  const [pDeposit, setPDeposit] = useState('');
  const [pPopular, setPPopular] = useState(false);

  useEffect(() => {
    const cfg = res?.data?.config;
    if (!cfg) return;
    setEventCategories(safeParseArr(cfg.eventCategoriesJson));
    setVenueTypes(safeParseArr(cfg.venueTypesJson));
    setWeddingServices(safeParseArr(cfg.weddingServicesJson));
    setCeremonies(safeParseArr(cfg.ceremoniesJson));
    setGuestAccommodation(safeParseArr(cfg.guestAccommodationJson));
    setCateringOptions(safeParseArr(cfg.cateringOptionsJson));
    setCateringPricing(safeParseObj(cfg.cateringPricingJson));
    setCorporateSpaces(safeParseArr(cfg.corporateSpacesJson));
    setCorporateTech(safeParseArr(cfg.corporateTechJson));
    setCorporatePricing(safeParseObj(cfg.corporatePricingJson));
    setSocialEvents(safeParseArr(cfg.socialEventsJson));
    setNotes(String(cfg.notes || ''));
  }, [res]);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const saveConfigMut = useMutation({
    mutationFn: () =>
      dashboardService.saveHotelEventConfig(hotelId, {
        isEnabled: true,
        eventCategories,
        venueTypes,
        weddingServices,
        ceremonies,
        guestAccommodation,
        cateringOptions,
        cateringPricing,
        corporateSpaces,
        corporateTech,
        corporatePricing,
        socialEvents,
        notes,
      }),
    onSuccess: (r) => {
      setFeedback(r?.message || 'Weddings & Events configuration saved.');
      qc.invalidateQueries({ queryKey: ['hotel-events', hotelId] });
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
    },
  });

  const addVenueMut = useMutation({
    mutationFn: () =>
      dashboardService.createPropertyVenue(hotelId, {
        name: vName.trim(),
        venueType: vType,
        locationType: vLoc,
        description: vDesc.trim() || null,
        areaSqFt: vArea || null,
        minSeating: vMin || null,
        maxSeating: vMax || null,
        floatingCapacity: vFloat || null,
        theatreCapacity: vTheatre || null,
        clusterCapacity: vCluster || null,
        classroomCapacity: vClassroom || null,
        boardroomCapacity: vBoardroom || null,
        uShapeCapacity: vUShape || null,
        diningCapacity: vDining || null,
        hasStage: vStage,
        hasDecoration: vDecor,
        hasAc: vAc,
        parkingCapacity: vParking || null,
        rentalHalfDay: vHalfDay || null,
        rentalFullDay: vFullDay || null,
        images: vImg.trim() ? [vImg.trim()] : [],
      }),
    onSuccess: (r) => {
      setFeedback(r?.message || 'Venue added.');
      setVName('');
      setVDesc('');
      setVArea('');
      setVMin('');
      setVMax('');
      setVFloat('');
      setVTheatre('');
      setVCluster('');
      setVClassroom('');
      setVBoardroom('');
      setVUShape('');
      setVDining('');
      setVParking('');
      setVHalfDay('');
      setVFullDay('');
      setVImg('');
      qc.invalidateQueries({ queryKey: ['hotel-events', hotelId] });
    },
  });

  const toggleVenueMut = useMutation({
    mutationFn: ({ venueId, isActive }: { venueId: string; isActive: boolean }) =>
      dashboardService.updatePropertyVenue(hotelId, venueId, { isActive }),
    onSuccess: () => {
      setFeedback('Venue status updated.');
      qc.invalidateQueries({ queryKey: ['hotel-events', hotelId] });
    },
  });

  const deleteVenueMut = useMutation({
    mutationFn: (venueId: string) => dashboardService.deletePropertyVenue(hotelId, venueId),
    onSuccess: () => {
      setFeedback('Venue removed.');
      qc.invalidateQueries({ queryKey: ['hotel-events', hotelId] });
    },
  });

  const addPkgMut = useMutation({
    mutationFn: () =>
      dashboardService.createEventPackage(hotelId, {
        name: pName.trim(),
        tier: pTier,
        description: pDesc.trim() || null,
        pricePerGuest: pPerGuest || null,
        fullVenueRental: pRental || null,
        minGuests: pMinGuests || null,
        inclusions: pInclusions
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean),
        advanceAmount: pAdvance || null,
        securityDeposit: pDeposit || null,
        isPopular: pPopular,
      }),
    onSuccess: (r) => {
      setFeedback(r?.message || 'Event package added.');
      setPName('');
      setPDesc('');
      setPPerGuest('');
      setPRental('');
      setPMinGuests('');
      setPInclusions('');
      setPAdvance('');
      setPDeposit('');
      setPPopular(false);
      qc.invalidateQueries({ queryKey: ['hotel-events', hotelId] });
    },
  });

  const deletePkgMut = useMutation({
    mutationFn: (pkgId: string) => dashboardService.deleteEventPackage(hotelId, pkgId),
    onSuccess: () => {
      setFeedback('Package removed.');
      qc.invalidateQueries({ queryKey: ['hotel-events', hotelId] });
    },
  });

  const venues = res?.data?.venues || [];
  const packages = res?.data?.packages || [];

  if (isLoading) {
    return (
      <div className="py-12 text-center text-xs text-muted flex items-center justify-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin text-gold-dark" /> Loading Weddings &amp; Events configuration...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sub-Navigation */}
      <div className="flex flex-wrap gap-1.5 bg-[#FAF8F4] border border-ivory-deep rounded-xl p-1.5">
        {[
          { id: 'availability' as SubTab, label: 'Availability & Types', icon: CalendarHeart },
          { id: 'venues' as SubTab, label: `Venues (${venues.length})`, icon: Building2 },
          { id: 'services' as SubTab, label: 'Wedding Services', icon: Sparkles },
          { id: 'catering' as SubTab, label: `Catering & Packages (${packages.length})`, icon: UtensilsCrossed },
          { id: 'corporate' as SubTab, label: 'Corporate (MICE)', icon: Briefcase },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setSubTab(t.id);
                setFeedback(null);
              }}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[11px] font-bold transition-all',
                subTab === t.id
                  ? 'bg-[#142C3E] text-amber-200 shadow-sm'
                  : 'text-charcoal hover:bg-white',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-semibold text-emerald-900 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
          </span>
          <button type="button" onClick={() => setFeedback(null)} className="font-bold opacity-70">✕</button>
        </div>
      )}

      {/* TAB 1: AVAILABILITY & TYPES */}
      {subTab === 'availability' && (
        <div className="space-y-5">
          <ChipGroup
            title="Event Hosting Availability"
            options={EVENT_CATEGORIES}
            selected={eventCategories}
            onToggle={(x) => toggleItem(eventCategories, setEventCategories, x)}
          />
          <ChipGroup
            title="Event Venue Types Available"
            options={VENUE_TYPES}
            selected={venueTypes}
            onToggle={(x) => toggleItem(venueTypes, setVenueTypes, x)}
          />
          <ChipGroup
            title="Social Events & Private Parties"
            options={SOCIAL_EVENTS}
            selected={socialEvents}
            onToggle={(x) => toggleItem(socialEvents, setSocialEvents, x)}
          />
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
              Additional Event &amp; Venue Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Sound curfew, decor restrictions, parking highlights..."
              className="input-luxury h-auto py-2 text-xs"
            />
          </div>
          <button
            type="button"
            disabled={saveConfigMut.isPending}
            onClick={() => saveConfigMut.mutate()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#087E83] hover:bg-[#06666A] px-5 py-2.5 text-xs font-bold text-white"
          >
            {saveConfigMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Availability &amp; Types
          </button>
        </div>
      )}

      {/* TAB 2: INDIVIDUAL VENUES */}
      {subTab === 'venues' && (
        <div className="space-y-5">
          {venues.length > 0 && (
            <div className="space-y-3">
              {venues.map((v) => {
                const imgs = safeParseArr(v.imagesJson);
                return (
                  <div key={String(v.id)} className="rounded-xl border border-ivory-deep bg-[#FAF8F4] p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        {imgs[0] && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={imgs[0]} alt={String(v.name)} className="h-14 w-20 rounded-lg object-cover border border-ivory-deep shrink-0" />
                        )}
                        <div className="min-w-0">
                          <p className="font-serif font-bold text-base text-forest">{String(v.name)}</p>
                          <p className="text-[11px] text-muted">
                            {String(v.venueType)} · {String(v.locationType)}
                            {v.areaSqFt ? ` · ${String(v.areaSqFt)} sq ft` : ''}
                          </p>
                          <div className="flex flex-wrap gap-1.5 mt-1 text-[10px] font-semibold">
                            {Boolean(v.hasStage) && <span className="rounded bg-white border border-ivory-deep px-1.5 py-0.5">Stage</span>}
                            {Boolean(v.hasDecoration) && <span className="rounded bg-white border border-ivory-deep px-1.5 py-0.5">Decor</span>}
                            {Boolean(v.hasAc) && <span className="rounded bg-white border border-ivory-deep px-1.5 py-0.5">AC</span>}
                            {v.parkingCapacity ? <span className="rounded bg-white border border-ivory-deep px-1.5 py-0.5">{String(v.parkingCapacity)} Cars</span> : null}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleVenueMut.mutate({ venueId: String(v.id), isActive: !v.isActive })}
                          className={cn(
                            'rounded-full px-2.5 py-1 text-[10px] font-bold border transition-colors',
                            v.isActive !== false
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-100 text-slate-600 border-slate-300 hover:bg-slate-200',
                          )}
                        >
                          {v.isActive !== false ? 'Active' : 'Paused'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteVenueMut.mutate(String(v.id))}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete venue"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-[10px] text-center">
                      {[
                        ['Seating', v.maxSeating ? `${v.minSeating || 0}–${v.maxSeating}` : '—'],
                        ['Floating', v.floatingCapacity || '—'],
                        ['Theatre', v.theatreCapacity || '—'],
                        ['Cluster', v.clusterCapacity || '—'],
                        ['Boardroom', v.boardroomCapacity || '—'],
                        ['Full Day', v.rentalFullDay ? formatInr(Number(v.rentalFullDay)) : '—'],
                      ].map(([k, val]) => (
                        <div key={String(k)} className="rounded bg-white border border-ivory-deep/70 py-1 px-1.5">
                          <span className="block text-[9px] text-muted uppercase">{String(k)}</span>
                          <span className="font-bold text-forest">{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Venue Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!vName.trim()) return;
              addVenueMut.mutate();
            }}
            className="rounded-xl border border-gold/40 bg-white p-4 space-y-3"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-gold-dark" /> Add Individual Venue
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input required value={vName} onChange={(e) => setVName(e.target.value)} placeholder="Venue Name (e.g. Royal Lawn) *" className="input-luxury h-9 text-xs" />
              <select value={vType} onChange={(e) => setVType(e.target.value)} className="input-luxury h-9 text-xs">
                {VENUE_TYPES.map((vt) => <option key={vt} value={vt}>{vt}</option>)}
              </select>
              <select value={vLoc} onChange={(e) => setVLoc(e.target.value)} className="input-luxury h-9 text-xs">
                <option value="OUTDOOR">Outdoor</option>
                <option value="INDOOR">Indoor</option>
                <option value="BOTH">Indoor &amp; Outdoor</option>
              </select>
            </div>
            <input value={vDesc} onChange={(e) => setVDesc(e.target.value)} placeholder="Short description of venue ambiance & highlights..." className="input-luxury h-9 text-xs" />
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <input type="number" value={vArea} onChange={(e) => setVArea(e.target.value)} placeholder="Area (sq ft)" className="input-luxury h-9 text-xs" />
              <input type="number" value={vMin} onChange={(e) => setVMin(e.target.value)} placeholder="Min Seating" className="input-luxury h-9 text-xs" />
              <input type="number" value={vMax} onChange={(e) => setVMax(e.target.value)} placeholder="Max Seating" className="input-luxury h-9 text-xs" />
              <input type="number" value={vFloat} onChange={(e) => setVFloat(e.target.value)} placeholder="Floating Cap." className="input-luxury h-9 text-xs" />
              <input type="number" value={vParking} onChange={(e) => setVParking(e.target.value)} placeholder="Parking Cars" className="input-luxury h-9 text-xs" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
              <input type="number" value={vTheatre} onChange={(e) => setVTheatre(e.target.value)} placeholder="Theatre" className="input-luxury h-9 text-xs" />
              <input type="number" value={vCluster} onChange={(e) => setVCluster(e.target.value)} placeholder="Cluster" className="input-luxury h-9 text-xs" />
              <input type="number" value={vClassroom} onChange={(e) => setVClassroom(e.target.value)} placeholder="Classroom" className="input-luxury h-9 text-xs" />
              <input type="number" value={vBoardroom} onChange={(e) => setVBoardroom(e.target.value)} placeholder="Boardroom" className="input-luxury h-9 text-xs" />
              <input type="number" value={vUShape} onChange={(e) => setVUShape(e.target.value)} placeholder="U-Shape" className="input-luxury h-9 text-xs" />
              <input type="number" value={vDining} onChange={(e) => setVDining(e.target.value)} placeholder="Dining" className="input-luxury h-9 text-xs" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input type="number" value={vHalfDay} onChange={(e) => setVHalfDay(e.target.value)} placeholder="Half-Day Rental (₹)" className="input-luxury h-9 text-xs" />
              <input type="number" value={vFullDay} onChange={(e) => setVFullDay(e.target.value)} placeholder="Full-Day Rental (₹)" className="input-luxury h-9 text-xs" />
              <input value={vImg} onChange={(e) => setVImg(e.target.value)} placeholder="Venue Image URL (optional)" className="input-luxury h-9 text-xs" />
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-semibold text-charcoal">
              <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={vStage} onChange={(e) => setVStage(e.target.checked)} /> Stage Available</label>
              <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={vDecor} onChange={(e) => setVDecor(e.target.checked)} /> Decoration Available</label>
              <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={vAc} onChange={(e) => setVAc(e.target.checked)} /> Air Conditioning</label>
            </div>
            <button
              type="submit"
              disabled={addVenueMut.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#142C3E] hover:bg-[#1E3F58] px-4 py-2 text-xs font-bold text-white"
            >
              {addVenueMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5 text-amber-300" />}
              Add Venue
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: WEDDING SERVICES */}
      {subTab === 'services' && (
        <div className="space-y-5">
          <ChipGroup
            title="Wedding Arrangements & Production"
            options={WEDDING_SERVICES}
            selected={weddingServices}
            onToggle={(x) => toggleItem(weddingServices, setWeddingServices, x)}
          />
          <ChipGroup
            title="Pre-Wedding & Wedding Ceremonies"
            options={CEREMONIES}
            selected={ceremonies}
            onToggle={(x) => toggleItem(ceremonies, setCeremonies, x)}
          />
          <ChipGroup
            title="Guest Accommodation & Hospitality"
            options={GUEST_ACCOMMODATION}
            selected={guestAccommodation}
            onToggle={(x) => toggleItem(guestAccommodation, setGuestAccommodation, x)}
          />
          <button
            type="button"
            disabled={saveConfigMut.isPending}
            onClick={() => saveConfigMut.mutate()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#087E83] hover:bg-[#06666A] px-5 py-2.5 text-xs font-bold text-white"
          >
            {saveConfigMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Wedding Services
          </button>
        </div>
      )}

      {/* TAB 4: CATERING & PACKAGES */}
      {subTab === 'catering' && (
        <div className="space-y-6">
          <ChipGroup
            title="Catering & Dining Options"
            options={CATERING_OPTIONS}
            selected={cateringOptions}
            onToggle={(x) => toggleItem(cateringOptions, setCateringOptions, x)}
          />

          <div className="rounded-xl bg-[#FAF8F4] border border-ivory-deep p-4 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-forest">Catering Pricing (₹)</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                ['vegPerPlate', 'Veg Per Plate'],
                ['nonVegPerPlate', 'Non-Veg Per Plate'],
                ['jainPerPlate', 'Jain Per Plate'],
                ['premiumPerPlate', 'Premium Menu'],
                ['childMeal', "Children's Meal"],
                ['minGuarantee', 'Min Guarantee Pax'],
                ['cateringTax', 'Catering GST %'],
                ['outsideCharges', 'Outside Catering Fee'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="text-[10px] text-muted block mb-0.5">{label}</label>
                  <input
                    value={cateringPricing[key] || ''}
                    onChange={(e) => setCateringPricing((p) => ({ ...p, [key]: e.target.value }))}
                    placeholder="0"
                    className="input-luxury h-8 text-xs bg-white"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              disabled={saveConfigMut.isPending}
              onClick={() => saveConfigMut.mutate()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#087E83] px-4 py-2 text-xs font-bold text-white"
            >
              <Save className="h-3.5 w-3.5" /> Save Catering &amp; Pricing
            </button>
          </div>

          {/* Packages List */}
          {packages.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {packages.map((pkg) => {
                const inc = safeParseArr(pkg.inclusionsJson);
                return (
                  <div key={String(pkg.id)} className="rounded-xl border border-gold/40 bg-white p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="badge-gold text-[9px]">{String(pkg.tier)}</span>
                        {Boolean(pkg.isPopular) && (
                          <span className="ml-1.5 rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[9px] font-bold text-amber-900">Popular</span>
                        )}
                        <p className="font-serif font-bold text-base text-forest mt-1">{String(pkg.name)}</p>
                      </div>
                      <button type="button" onClick={() => deletePkgMut.mutate(String(pkg.id))} className="text-red-600 p-1 hover:bg-red-50 rounded">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs font-bold text-[#087E83]">
                      {pkg.pricePerGuest ? `${formatInr(Number(pkg.pricePerGuest))} / guest` : ''}
                      {pkg.fullVenueRental ? ` · Venue ${formatInr(Number(pkg.fullVenueRental))}` : ''}
                    </p>
                    {inc.length > 0 && (
                      <ul className="text-[11px] text-charcoal space-y-0.5 list-disc pl-4">
                        {inc.map((i, idx) => <li key={idx}>{i}</li>)}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Package */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!pName.trim()) return;
              addPkgMut.mutate();
            }}
            className="rounded-xl border border-gold/40 bg-white p-4 space-y-3"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-forest flex items-center gap-1.5">
              <Package className="h-4 w-4 text-gold-dark" /> Add Wedding / Event Package
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input required value={pName} onChange={(e) => setPName(e.target.value)} placeholder="e.g. Gold Wedding Package *" className="input-luxury h-9 text-xs" />
              <select value={pTier} onChange={(e) => setPTier(e.target.value)} className="input-luxury h-9 text-xs">
                <option value="SILVER">Silver</option>
                <option value="GOLD">Gold</option>
                <option value="PLATINUM">Platinum</option>
                <option value="CORPORATE">Corporate</option>
                <option value="SOCIAL">Social Event</option>
                <option value="CUSTOM">Custom</option>
              </select>
              <input type="number" value={pPerGuest} onChange={(e) => setPPerGuest(e.target.value)} placeholder="₹ / guest" className="input-luxury h-9 text-xs" />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input type="number" value={pRental} onChange={(e) => setPRental(e.target.value)} placeholder="Full Venue Rental ₹" className="input-luxury h-9 text-xs" />
              <input type="number" value={pMinGuests} onChange={(e) => setPMinGuests(e.target.value)} placeholder="Min Guests" className="input-luxury h-9 text-xs" />
              <input type="number" value={pAdvance} onChange={(e) => setPAdvance(e.target.value)} placeholder="Advance ₹" className="input-luxury h-9 text-xs" />
              <input type="number" value={pDeposit} onChange={(e) => setPDeposit(e.target.value)} placeholder="Security Deposit ₹" className="input-luxury h-9 text-xs" />
            </div>
            <input value={pInclusions} onChange={(e) => setPInclusions(e.target.value)} placeholder="Inclusions (comma separated: Mandap, Theme Decor, Veg Menu, DJ, Coordinator)" className="input-luxury h-9 text-xs" />
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal">
              <input type="checkbox" checked={pPopular} onChange={(e) => setPPopular(e.target.checked)} /> Mark as Popular Package
            </label>
            <button type="submit" disabled={addPkgMut.isPending} className="inline-flex items-center gap-1.5 rounded-lg bg-[#142C3E] px-4 py-2 text-xs font-bold text-white">
              <Plus className="h-3.5 w-3.5 text-amber-300" /> Add Package
            </button>
          </form>
        </div>
      )}

      {/* TAB 5: CORPORATE (MICE) */}
      {subTab === 'corporate' && (
        <div className="space-y-5">
          <ChipGroup
            title="Corporate Spaces Available"
            options={CORPORATE_SPACES}
            selected={corporateSpaces}
            onToggle={(x) => toggleItem(corporateSpaces, setCorporateSpaces, x)}
          />
          <ChipGroup
            title="Technical & AV Facilities"
            options={CORPORATE_TECH}
            selected={corporateTech}
            onToggle={(x) => toggleItem(corporateTech, setCorporateTech, x)}
          />
          <div className="rounded-xl bg-[#FAF8F4] border border-ivory-deep p-4 space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-forest">Corporate Pricing (₹)</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                ['hourlyRental', 'Hourly Rental'],
                ['halfDayRental', 'Half-Day Rental'],
                ['fullDayRental', 'Full-Day Rental'],
                ['perPersonPkg', 'Per-Person Package'],
                ['fbPackage', 'Food & Beverage Pkg'],
                ['equipmentRental', 'AV Equipment Rental'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="text-[10px] text-muted block mb-0.5">{label}</label>
                  <input
                    value={corporatePricing[key] || ''}
                    onChange={(e) => setCorporatePricing((p) => ({ ...p, [key]: e.target.value }))}
                    placeholder="0"
                    className="input-luxury h-8 text-xs bg-white"
                  />
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            disabled={saveConfigMut.isPending}
            onClick={() => saveConfigMut.mutate()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#087E83] hover:bg-[#06666A] px-5 py-2.5 text-xs font-bold text-white"
          >
            {saveConfigMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save Corporate (MICE) Config
          </button>
        </div>
      )}
    </div>
  );
}
