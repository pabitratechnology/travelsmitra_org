'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  CheckCircle2,
  FileCheck2,
  FileText,
  Globe2,
  Images,
  IndianRupee,
  MapPin,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { catalogService, dashboardService } from '@/services/catalog.service';
import { HotelGalleryManager } from '@/components/HotelGalleryManager';
import { cn, formatInr } from '@/lib/utils';

const STEPS = [
  { num: 1, title: 'Basic Info', icon: Building2, desc: 'Property identity, category & scale' },
  { num: 2, title: 'Description', icon: FileText, desc: 'Overview & property highlights' },
  { num: 3, title: 'Location & Map', icon: MapPin, desc: 'Address, district, landmarks & GPS' },
  { num: 4, title: 'Rooms', icon: BedDouble, desc: 'Add room categories & capacities' },
  { num: 5, title: 'Pricing & Tax', icon: IndianRupee, desc: 'Base tariff, GST & check-in timings' },
  { num: 6, title: 'Photos & Video', icon: Images, desc: 'Categorized media & 360° tour' },
  { num: 7, title: 'Facilities', icon: Sparkles, desc: 'Amenities, wedding & event flags' },
  { num: 8, title: 'Policies', icon: ShieldCheck, desc: 'House rules, child, pet & cancel rules' },
  { num: 9, title: 'Legal & Docs', icon: FileCheck2, desc: 'Contact & verification documents' },
  { num: 10, title: 'SEO & Publish', icon: Globe2, desc: 'Search metadata, preview & submit' },
];

const FACILITY_GROUPS: Array<{ group: string; items: string[] }> = [
  { group: 'General & Comfort', items: ['Free WiFi', '24x7 Reception', 'AC Rooms', 'Elevator', 'Power Backup', 'Laundry'] },
  { group: 'Dining', items: ['Restaurant', 'Free Breakfast', 'Room Service', 'Café / Lounge', 'Pure Veg Options'] },
  { group: 'Recreation & Wellness', items: ['Swimming Pool', 'Spa & Wellness', 'Gym / Fitness', 'Garden Lawn', 'Beach Access'] },
  { group: 'Business & Events', items: ['Banquet Hall', 'Conference Room', 'Projector / AV', 'Business Centre'] },
  { group: 'Transport & Family', items: ['Free Parking', 'Airport Transfer', 'Travel Desk', 'Family Rooms', 'Kids Play Area', 'Wheelchair Access'] },
];

const DOC_TYPES = [
  { id: 'GST', label: 'GST Certificate' },
  { id: 'PAN', label: 'PAN Card' },
  { id: 'TRADE_LICENSE', label: 'Trade License' },
  { id: 'BUSINESS_REG', label: 'Business Registration' },
  { id: 'BANK_PROOF', label: 'Cancelled Cheque / Bank Proof' },
  { id: 'AUTH_LETTER', label: 'Property Authorization Letter' },
];

export function PropertyOnboardingWizard({
  mode,
  onComplete,
}: {
  mode: 'partner' | 'admin';
  onComplete?: (msg: string) => void;
}) {
  const qc = useQueryClient();
  const [step, setStep] = useState(1);
  const [hotelId, setHotelId] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Step 1: Basic
  const [name, setName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [tagline, setTagline] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [category, setCategory] = useState('LUXURY_HOTEL');
  const [ownershipType, setOwnershipType] = useState('PRIVATE');
  const [starRating, setStarRating] = useState('4');
  const [establishedYear, setEstablishedYear] = useState('');
  const [totalFloors, setTotalFloors] = useState('');
  const [totalRooms, setTotalRooms] = useState('');
  const [totalCapacity, setTotalCapacity] = useState('');

  // Step 2: Description & Highlights
  const [description, setDescription] = useState('');
  const [highlightInput, setHighlightInput] = useState('');
  const [highlights, setHighlights] = useState<string[]>([]);

  // Step 3: Location
  const [country, setCountry] = useState('India');
  const [stateVal, setStateVal] = useState('Odisha');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('Puri');
  const [locality, setLocality] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('752001');
  const [landmark, setLandmark] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [nearbyText, setNearbyText] = useState('');

  // Step 4: Quick Room Category builder
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [roomName, setRoomName] = useState('');
  const [roomCat, setRoomCat] = useState('DELUXE');
  const [roomBed, setRoomBed] = useState('1 King Bed');
  const [roomWeekday, setRoomWeekday] = useState('');
  const [roomWeekend, setRoomWeekend] = useState('');
  const [roomUnits, setRoomUnits] = useState('5');
  const [roomSize, setRoomSize] = useState('');

  // Step 5: Pricing & Timings
  const [startingPrice, setStartingPrice] = useState('');
  const [gstRate, setGstRate] = useState('12');
  const [checkInTime, setCheckInTime] = useState('14:00');
  const [checkOutTime, setCheckOutTime] = useState('11:00');
  const [advancePaymentPolicy, setAdvancePaymentPolicy] = useState('50% advance to confirm, balance at check-in.');

  // Step 6: Video & Virtual Tour
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [virtualTourUrl, setVirtualTourUrl] = useState('');

  // Step 7: Facilities
  const [facilities, setFacilities] = useState<string[]>(['Free WiFi', 'Free Parking', '24x7 Reception']);
  const [customFacility, setCustomFacility] = useState('');
  const [hasWedding, setHasWedding] = useState(false);
  const [hasBanquet, setHasBanquet] = useState(false);

  // Step 8: Policies
  const [earlyCheckInPolicy, setEarlyCheckInPolicy] = useState('Subject to availability on arrival.');
  const [lateCheckOutPolicy, setLateCheckOutPolicy] = useState('Subject to availability; additional charges may apply.');
  const [childPolicy, setChildPolicy] = useState('Children under 5 stay complimentary using existing bedding.');
  const [petPolicy, setPetPolicy] = useState('Pets not permitted unless approved in writing.');
  const [smokingPolicy, setSmokingPolicy] = useState('Designated outdoor smoking zones only.');
  const [idRequirement, setIdRequirement] = useState('Valid government-issued photo ID mandatory for all adult guests.');
  const [cancellationPolicy, setCancellationPolicy] = useState('Free cancellation up to 48 hours prior to check-in.');
  const [noShowPolicy, setNoShowPolicy] = useState('First night tariff may apply for no-shows.');

  // Step 9: Contact & Legal Docs
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [docType, setDocType] = useState('GST');
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Step 10: SEO
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [focusKeyword, setFocusKeyword] = useState('');
  const [secondaryKeywords, setSecondaryKeywords] = useState('');
  const [robotsIndex, setRobotsIndex] = useState(true);

  const { data: destinationsRes } = useQuery({
    queryKey: ['destinations'],
    queryFn: () => catalogService.getDestinations(),
  });

  const { data: manageRes, refetch: refetchManage } = useQuery({
    queryKey: ['hotel-manage', hotelId],
    queryFn: () => dashboardService.getHotelManageDetail(hotelId!),
    enabled: Boolean(hotelId),
  });

  const managedHotel = manageRes?.data;
  const roomTypes = (managedHotel?.roomTypes as Array<Record<string, unknown>>) || [];
  const images = (managedHotel?.images as Array<Record<string, unknown>>) || [];
  const docs = (managedHotel?.documents as Array<Record<string, unknown>>) || [];

  // Unsaved changes browser warning
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  // Auto-generate SEO defaults when name/city entered
  useEffect(() => {
    if (name && !metaTitle) setMetaTitle(`${name} | Verified Hotel Booking in ${city} — Hotel Travel Mitra`);
    if (name && !focusKeyword) setFocusKeyword(`${name} ${city}`.trim());
  }, [name, city, metaTitle, focusKeyword]);

  const markDirty = () => {
    if (!dirty) setDirty(true);
  };

  const buildPayload = (isDraft: boolean, currentStep = step) => ({
    name: name.trim() || 'Untitled Draft Property',
    displayName: displayName.trim() || undefined,
    tagline: tagline.trim() || undefined,
    destinationId: destinationId || undefined,
    category,
    ownershipType,
    starRating: Number(starRating) || 4,
    establishedYear: Number(establishedYear) || undefined,
    totalFloors: Number(totalFloors) || undefined,
    totalRooms: Number(totalRooms) || undefined,
    totalCapacity: Number(totalCapacity) || undefined,
    description: description.trim() || `${name.trim() || 'New property'} in ${city}, ${stateVal}.`,
    highlights,
    country,
    state: stateVal,
    district: district || undefined,
    city: city || 'Puri',
    locality: locality || undefined,
    address: address.trim() || `${city}, ${stateVal}`,
    pinCode: pinCode || '751001',
    landmark: landmark || undefined,
    googleMapsUrl: googleMapsUrl || undefined,
    nearbyAttractions: nearbyText.split(',').map((s) => s.trim()).filter(Boolean),
    startingPrice: Number(startingPrice) || 0,
    gstRate: Number(gstRate) || 12,
    checkInTime,
    checkOutTime,
    advancePaymentPolicy,
    videoUrls: videoUrlInput.split(',').map((s) => s.trim()).filter(Boolean),
    virtualTourUrl: virtualTourUrl || undefined,
    facilities,
    hasWeddingFacilities: hasWedding,
    hasBanquetFacilities: hasBanquet,
    earlyCheckInPolicy,
    lateCheckOutPolicy,
    childPolicy,
    petPolicy,
    smokingPolicy,
    idRequirement,
    cancellationPolicy,
    noShowPolicy,
    contactEmail: contactEmail || undefined,
    contactPhone: contactPhone || undefined,
    isDraft,
    onboardingStep: currentStep,
  });

  const saveDraft = async (silent = false, targetStep = step): Promise<string | null> => {
    setErr(null);
    if (!silent) setMsg(null);
    if (!name.trim()) {
      setErr('Please enter a Property Name before saving.');
      return null;
    }
    try {
      let id = hotelId;
      if (!id) {
        const res =
          mode === 'admin'
            ? await dashboardService.createAdminHotel(buildPayload(true, targetStep))
            : await dashboardService.createHotel({
                ...buildPayload(true, targetStep),
                destinationId: destinationId || destinationsRes?.data?.[0]?.id,
              });
        id = String((res?.data as { id?: string } | undefined)?.id || '');
        if (!id) throw new Error('Could not create draft property.');
        setHotelId(id);
      } else {
        await dashboardService.updateHotel(id, buildPayload(true, targetStep));
      }
      setDirty(false);
      qc.invalidateQueries({ queryKey: ['partner-hotels'] });
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      if (!silent) setMsg(`Draft saved automatically (Step ${targetStep}/10).`);
      return id;
    } catch (e) {
      setErr((e as Error).message || 'Failed to save draft.');
      return null;
    }
  };

  const addRoomMut = useMutation({
    mutationFn: async () => {
      const id = hotelId || (await saveDraft(true, 4));
      if (!id) throw new Error('Save property basics first.');
      const payload = {
        hotelId: id,
        name: roomName.trim(),
        category: roomCat,
        bedConfiguration: roomBed,
        description: `${roomName.trim()} featuring modern comfort and verified amenities.`,
        weekdayPrice: Number(roomWeekday) || 0,
        weekendPrice: Number(roomWeekend) || Number(roomWeekday) || 0,
        totalInventory: Number(roomUnits) || 5,
        sizeSqFt: Number(roomSize) || undefined,
      };
      return editingRoomId
        ? dashboardService.updateRoomType(editingRoomId, payload)
        : dashboardService.createRoomType(payload);
    },
    onSuccess: () => {
      setMsg(editingRoomId ? `Room category "${roomName}" updated.` : `Room category "${roomName}" added.`);
      setEditingRoomId(null);
      setRoomName('');
      setRoomWeekday('');
      setRoomWeekend('');
      setRoomSize('');
      refetchManage();
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      qc.invalidateQueries({ queryKey: ['partner-hotels'] });
      qc.invalidateQueries({ queryKey: ['hotels'] });
    },
    onError: (e) => setErr((e as Error).message),
  });

  const deleteRoomMut = useMutation({
    mutationFn: (id: string) => dashboardService.deleteRoomType(id),
    onSuccess: (res, id) => {
      setMsg(res?.message || 'Room category removed.');
      if (editingRoomId === id) {
        setEditingRoomId(null);
        setRoomName('');
        setRoomWeekday('');
        setRoomWeekend('');
        setRoomSize('');
      }
      refetchManage();
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      qc.invalidateQueries({ queryKey: ['partner-hotels'] });
      qc.invalidateQueries({ queryKey: ['hotels'] });
    },
    onError: (e) => setErr((e as Error).message),
  });

  const handleDocUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadingDoc(true);
    setErr(null);
    try {
      const id = hotelId || (await saveDraft(true, 9));
      if (!id) return;
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const token =
        typeof window !== 'undefined' ? window.localStorage.getItem('tm_access_token') : null;
      const fd = new FormData();
      fd.append('file', file);
      fd.append('docType', docType);
      const res = await fetch(`${apiUrl}/hotels/${id}/documents/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Document upload failed.');
      setMsg(`${docType} document uploaded for verification.`);
      refetchManage();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleFinalPublish = async () => {
    setErr(null);
    const id = await saveDraft(true, 10);
    if (!id) return;
    try {
      await dashboardService.upsertHotelSeo(id, {
        metaTitle,
        metaDescription,
        focusKeyword,
        secondaryKeywords,
        robotsIndex,
      });
      await dashboardService.updateHotel(id, { isDraft: false, onboardingStep: 10 });
      const doneMsg =
        mode === 'admin'
          ? `"${name}" published live with full SEO, rooms, media & policies.`
          : `"${name}" submitted for admin verification & publication!`;
      setMsg(doneMsg);
      setDirty(false);
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      qc.invalidateQueries({ queryKey: ['partner-hotels'] });
      qc.invalidateQueries({ queryKey: ['hotels'] });
      onComplete?.(doneMsg);
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  const goNext = async () => {
    if (step === 1 && !name.trim()) {
      setErr('Enter Property Name to proceed.');
      return;
    }
    if (step < 10) {
      if (name.trim()) await saveDraft(true, step + 1);
      setStep((s) => s + 1);
    }
  };

  const currentMeta = STEPS[step - 1];
  const progressPct = Math.round((step / 10) * 100);

  return (
    <div className="space-y-6 w-full" onChange={markDirty}>
      {/* Wizard Top Header — Deep Navy #142C3E / Teal #087E83 / Warm Gold #C6A15B */}
      <div className="rounded-2xl bg-[#142C3E] text-white p-6 shadow-md border border-[#C6A15B]/35 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C6A15B]">
              Hotel Travel Mitra · 10-Step Property Onboarding Wizard
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
              {currentMeta.num}. {currentMeta.title}
            </h2>
            <p className="text-xs text-[#E9EDF0] mt-0.5">{currentMeta.desc}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {hotelId && (
              <span className="rounded-full bg-[#087E83]/40 border border-[#087E83] px-3 py-1 text-[10px] font-bold text-white">
                Draft Saved
              </span>
            )}
            <button
              type="button"
              onClick={() => saveDraft(false, step)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A15B] px-4 py-2 text-xs font-bold text-[#142C3E] hover:bg-[#d8b46d] transition-colors"
            >
              <Save className="h-3.5 w-3.5" /> Save Draft
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-[11px] font-semibold text-[#E9EDF0]">
            <span>Step {step} of 10</span>
            <span>{progressPct}% Complete</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#087E83] to-[#C6A15B] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 pt-1">
            {STEPS.map((s) => (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num)}
                title={`${s.num}. ${s.title}`}
                className={cn(
                  'rounded-md py-1.5 text-[10px] font-bold transition-all border',
                  s.num === step
                    ? 'bg-[#C6A15B] text-[#142C3E] border-[#C6A15B]'
                    : s.num < step
                      ? 'bg-[#087E83] text-white border-[#087E83]'
                      : 'bg-white/10 text-white/75 border-white/15 hover:bg-white/20',
                )}
              >
                {s.num}
              </button>
            ))}
          </div>
        </div>
      </div>

      {msg && (
        <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 w-full">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {msg}
        </div>
      )}
      {err && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-800">
          {err}
        </div>
      )}

      {/* Step Content Card */}
      <div className="bg-white border border-[#E9EDF0] rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="label-luxury">Property Name *</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Royal Palm Beach Resort" className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Display Name (Optional)</label>
              <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Short public name" className="input-luxury h-10 text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-luxury">Tagline</label>
              <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Oceanfront serenity & destination wedding lawns" className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Destination</label>
              <select value={destinationId} onChange={(e) => setDestinationId(e.target.value)} className="input-luxury h-10 text-xs">
                <option value="">Auto-match by city</option>
                {(destinationsRes?.data || []).map((d) => (
                  <option key={d.id} value={d.id}>{d.name}, {d.state}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-luxury">Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-luxury h-10 text-xs">
                <option value="LUXURY_HOTEL">Luxury Hotel</option>
                <option value="LUXURY_RESORT">Luxury Resort</option>
                <option value="BEACH_RESORT">Beach Resort</option>
                <option value="HERITAGE_HOTEL">Heritage Hotel</option>
                <option value="BOUTIQUE_HOTEL">Boutique Hotel</option>
                <option value="WEDDING_RESORT">Wedding Resort</option>
                <option value="BUSINESS_HOTEL">Business Hotel</option>
                <option value="FAMILY_HOTEL">Family Hotel</option>
                <option value="BUDGET_HOTEL">Budget Hotel</option>
              </select>
            </div>
            <div>
              <label className="label-luxury">Ownership Type</label>
              <select value={ownershipType} onChange={(e) => setOwnershipType(e.target.value)} className="input-luxury h-10 text-xs">
                <option value="PRIVATE">Private / Independent</option>
                <option value="CHAIN">Hotel Chain</option>
                <option value="FRANCHISE">Franchise</option>
                <option value="LEASED">Leased</option>
                <option value="HERITAGE_TRUST">Heritage Trust</option>
              </select>
            </div>
            <div>
              <label className="label-luxury">Star Rating</label>
              <select value={starRating} onChange={(e) => setStarRating(e.target.value)} className="input-luxury h-10 text-xs">
                {[5, 4, 3, 2, 1].map((s) => <option key={s} value={String(s)}>{s} Star</option>)}
              </select>
            </div>
            <div>
              <label className="label-luxury">Year Established</label>
              <input type="number" value={establishedYear} onChange={(e) => setEstablishedYear(e.target.value)} placeholder="2018" className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Total Floors</label>
              <input type="number" value={totalFloors} onChange={(e) => setTotalFloors(e.target.value)} placeholder="5" className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Total Rooms / Capacity</label>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" value={totalRooms} onChange={(e) => setTotalRooms(e.target.value)} placeholder="Rooms" className="input-luxury h-10 text-xs" />
                <input type="number" value={totalCapacity} onChange={(e) => setTotalCapacity(e.target.value)} placeholder="Guests" className="input-luxury h-10 text-xs" />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div>
              <label className="label-luxury">Full Property Description *</label>
              <textarea rows={5} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe architecture, ambiance, rooms, views, dining, and celebration capabilities..." className="input-luxury text-xs" />
            </div>
            <div>
              <label className="label-luxury">Key Highlights (press Add)</label>
              <div className="flex gap-2">
                <input value={highlightInput} onChange={(e) => setHighlightInput(e.target.value)} placeholder="e.g. Direct private beach access" className="input-luxury h-10 text-xs flex-1" />
                <button
                  type="button"
                  onClick={() => {
                    if (!highlightInput.trim()) return;
                    setHighlights((p) => [...p, highlightInput.trim()]);
                    setHighlightInput('');
                  }}
                  className="btn-primary h-10 px-4 text-xs"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2 mt-3">
                {highlights.map((h, i) => (
                  <span key={h + i} className="inline-flex items-center gap-1.5 rounded-full bg-[#F8F7F3] border border-[#E9EDF0] px-3 py-1 text-xs font-semibold text-[#142C3E]">
                    {h}
                    <button type="button" onClick={() => setHighlights((p) => p.filter((_, idx) => idx !== i))} className="text-red-600 font-bold">×</button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="label-luxury">Street Address *</label>
              <input value={address} onChange={(e) => setAddress(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Locality / Area</label>
              <input value={locality} onChange={(e) => setLocality(e.target.value)} placeholder="Marine Drive" className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">City *</label>
              <input value={city} onChange={(e) => setCity(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">District</label>
              <input value={district} onChange={(e) => setDistrict(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">State *</label>
              <input value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">PIN Code</label>
              <input value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Country</label>
              <input value={country} onChange={(e) => setCountry(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Landmark</label>
              <input value={landmark} onChange={(e) => setLandmark(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div className="sm:col-span-2">
              <label className="label-luxury">Google Maps URL</label>
              <input value={googleMapsUrl} onChange={(e) => setGoogleMapsUrl(e.target.value)} placeholder="https://maps.google.com/..." className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Nearby Attractions (comma-sep)</label>
              <input value={nearbyText} onChange={(e) => setNearbyText(e.target.value)} placeholder="Beach 0.5km, Temple 3km" className="input-luxury h-10 text-xs" />
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8F7F3] border border-[#E9EDF0] rounded-xl p-4">
              <input value={roomName} onChange={(e) => setRoomName(e.target.value)} placeholder="Room Name (e.g. Ocean Suite)" className="input-luxury h-10 text-xs bg-white" />
              <select value={roomCat} onChange={(e) => setRoomCat(e.target.value)} className="input-luxury h-10 text-xs bg-white">
                <option value="DELUXE">DELUXE</option>
                <option value="PREMIUM">PREMIUM</option>
                <option value="EXECUTIVE">EXECUTIVE</option>
                <option value="SUITE">SUITE</option>
                <option value="VILLA">VILLA</option>
              </select>
              <input value={roomBed} onChange={(e) => setRoomBed(e.target.value)} placeholder="Bed (1 King Bed)" className="input-luxury h-10 text-xs bg-white" />
              <input type="number" value={roomWeekday} onChange={(e) => setRoomWeekday(e.target.value)} placeholder="Weekday Tariff (₹)" className="input-luxury h-10 text-xs bg-white" />
              <input type="number" value={roomWeekend} onChange={(e) => setRoomWeekend(e.target.value)} placeholder="Weekend Tariff (₹)" className="input-luxury h-10 text-xs bg-white" />
              <div className="flex gap-2">
                <input type="number" value={roomUnits} onChange={(e) => setRoomUnits(e.target.value)} placeholder="Units" className="input-luxury h-10 text-xs bg-white w-20" />
                <button type="button" onClick={() => addRoomMut.mutate()} disabled={!roomName.trim() || addRoomMut.isPending} className="btn-primary h-10 px-4 text-xs flex-1">
                  <Plus className="h-3.5 w-3.5" /> {editingRoomId ? 'Save Room' : 'Add Room'}
                </button>
                {editingRoomId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRoomId(null);
                      setRoomName('');
                      setRoomWeekday('');
                      setRoomWeekend('');
                      setRoomSize('');
                    }}
                    className="h-10 rounded-lg border border-[#E9EDF0] bg-white px-3 text-xs font-semibold text-muted"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
            {roomTypes.length > 0 && (
              <div className="space-y-2">
                {roomTypes.map((rt) => (
                  <div key={String(rt.id)} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-[#E9EDF0] p-3.5 text-xs">
                    <div>
                      <strong className="text-[#142C3E] text-sm">{String(rt.name)}</strong>
                      <p className="text-muted">{String(rt.category)} · {String(rt.bedConfiguration)} · {String(rt.totalInventory)} units</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <strong className="font-serif text-lg text-[#087E83]">{formatInr(rt.weekdayPrice as number)}</strong>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRoomId(String(rt.id));
                          setRoomName(String(rt.name || ''));
                          setRoomCat(String(rt.category || 'DELUXE'));
                          setRoomBed(String(rt.bedConfiguration || '1 King Bed'));
                          setRoomWeekday(String(rt.weekdayPrice ?? ''));
                          setRoomWeekend(String(rt.weekendPrice ?? ''));
                          setRoomUnits(String(rt.totalInventory ?? '5'));
                          setRoomSize(rt.sizeSqFt ? String(rt.sizeSqFt) : '');
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-[#142C3E]/20 bg-ivory px-2.5 py-1 text-[11px] font-semibold text-[#142C3E] hover:bg-[#142C3E] hover:text-white"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        disabled={deleteRoomMut.isPending}
                        onClick={() => {
                          if (window.confirm(`Remove room category "${String(rt.name)}"?`)) {
                            deleteRoomMut.mutate(String(rt.id));
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-600 hover:text-white disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {step === 5 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <label className="label-luxury mb-0">Starting Tariff (₹ / night)</label>
                <button
                  type="button"
                  onClick={() => setStartingPrice(startingPrice === '0' ? '4500' : '0')}
                  className="text-[10px] font-bold text-[#087E83] hover:underline"
                >
                  {startingPrice === '0' || !startingPrice ? 'Enter Price' : 'On Request'}
                </button>
              </div>
              <input
                type="number"
                min={0}
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
                placeholder="0 = Price on Request"
                className="input-luxury h-10 text-xs mt-1"
              />
              <p className="text-[10px] text-muted mt-1">0 = Price on Request (varies by season &amp; dates)</p>
            </div>
            <div>
              <label className="label-luxury">GST Rate (%)</label>
              <select value={gstRate} onChange={(e) => setGstRate(e.target.value)} className="input-luxury h-10 text-xs">
                <option value="0">0% (Exempt)</option>
                <option value="12">12%</option>
                <option value="18">18%</option>
              </select>
            </div>
            <div>
              <label className="label-luxury">Check-In Time</label>
              <input value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div>
              <label className="label-luxury">Check-Out Time</label>
              <input value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} className="input-luxury h-10 text-xs" />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <label className="label-luxury">Advance Payment &amp; Booking Terms</label>
              <textarea rows={2} value={advancePaymentPolicy} onChange={(e) => setAdvancePaymentPolicy(e.target.value)} className="input-luxury text-xs" />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-5">
            {hotelId ? (
              <HotelGalleryManager
                hotelId={hotelId}
                images={images}
                onFeedback={(m) => { setMsg(m); refetchManage(); }}
                onError={(e) => setErr(e)}
              />
            ) : (
              <div className="rounded-xl bg-[#F8F7F3] border border-[#E9EDF0] p-6 text-center space-y-3">
                <p className="text-sm font-semibold text-[#142C3E]">Save your draft once to unlock multi-angle drag-and-drop photo uploads.</p>
                <button type="button" onClick={() => saveDraft(false, 6)} className="btn-gold px-5 py-2 text-xs">
                  Save Draft &amp; Enable Uploader
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E9EDF0]">
              <div>
                <label className="label-luxury">Video URLs (comma-separated)</label>
                <input value={videoUrlInput} onChange={(e) => setVideoUrlInput(e.target.value)} placeholder="https://youtube.com/..." className="input-luxury h-10 text-xs" />
              </div>
              <div>
                <label className="label-luxury">360° Virtual Tour URL</label>
                <input value={virtualTourUrl} onChange={(e) => setVirtualTourUrl(e.target.value)} placeholder="https://..." className="input-luxury h-10 text-xs" />
              </div>
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-5">
            {FACILITY_GROUPS.map((grp) => (
              <div key={grp.group} className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#087E83]">{grp.group}</p>
                <div className="flex flex-wrap gap-2">
                  {grp.items.map((item) => {
                    const active = facilities.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setFacilities((p) => active ? p.filter((x) => x !== item) : [...p, item])}
                        className={cn(
                          'rounded-full px-3 py-1.5 text-xs font-semibold border transition-colors',
                          active ? 'bg-[#142C3E] text-white border-[#142C3E]' : 'bg-[#F8F7F3] text-[#253443] border-[#E9EDF0] hover:border-[#C6A15B]',
                        )}
                      >
                        {active ? '✓ ' : '+ '}{item}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <input value={customFacility} onChange={(e) => setCustomFacility(e.target.value)} placeholder="Add custom facility..." className="input-luxury h-10 text-xs flex-1" />
              <button type="button" onClick={() => { if (!customFacility.trim()) return; setFacilities((p) => [...p, customFacility.trim()]); setCustomFacility(''); }} className="btn-outline h-10 px-4 text-xs">
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            <div className="flex flex-wrap gap-6 pt-3 border-t border-[#E9EDF0] text-xs font-bold text-[#142C3E]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={hasWedding} onChange={(e) => setHasWedding(e.target.checked)} className="accent-[#087E83] h-4 w-4" />
                Destination Wedding Ready
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={hasBanquet} onChange={(e) => setHasBanquet(e.target.checked)} className="accent-[#087E83] h-4 w-4" />
                Banquet Halls Available
              </label>
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="label-luxury">Early Check-In Policy</label><textarea rows={2} value={earlyCheckInPolicy} onChange={(e) => setEarlyCheckInPolicy(e.target.value)} className="input-luxury text-xs" /></div>
            <div><label className="label-luxury">Late Check-Out Policy</label><textarea rows={2} value={lateCheckOutPolicy} onChange={(e) => setLateCheckOutPolicy(e.target.value)} className="input-luxury text-xs" /></div>
            <div><label className="label-luxury">Child Policy</label><textarea rows={2} value={childPolicy} onChange={(e) => setChildPolicy(e.target.value)} className="input-luxury text-xs" /></div>
            <div><label className="label-luxury">Pet Policy</label><textarea rows={2} value={petPolicy} onChange={(e) => setPetPolicy(e.target.value)} className="input-luxury text-xs" /></div>
            <div><label className="label-luxury">Smoking Policy</label><textarea rows={2} value={smokingPolicy} onChange={(e) => setSmokingPolicy(e.target.value)} className="input-luxury text-xs" /></div>
            <div><label className="label-luxury">Guest ID Requirement</label><textarea rows={2} value={idRequirement} onChange={(e) => setIdRequirement(e.target.value)} className="input-luxury text-xs" /></div>
            <div><label className="label-luxury">Cancellation &amp; Refund Policy</label><textarea rows={2} value={cancellationPolicy} onChange={(e) => setCancellationPolicy(e.target.value)} className="input-luxury text-xs" /></div>
            <div><label className="label-luxury">No-Show Rule</label><textarea rows={2} value={noShowPolicy} onChange={(e) => setNoShowPolicy(e.target.value)} className="input-luxury text-xs" /></div>
          </div>
        )}

        {step === 9 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="label-luxury">Reservations / Owner Email</label><input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="input-luxury h-10 text-xs" /></div>
              <div><label className="label-luxury">Reservations / Owner Phone</label><input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="input-luxury h-10 text-xs" /></div>
            </div>
            <div className="rounded-xl bg-[#F8F7F3] border border-[#E9EDF0] p-5 space-y-3">
              <p className="text-sm font-bold text-[#142C3E]">Upload Legal Verification Documents (PDF / JPG / PNG)</p>
              <div className="flex flex-col sm:flex-row gap-3">
                <select value={docType} onChange={(e) => setDocType(e.target.value)} className="input-luxury h-10 text-xs bg-white sm:w-64">
                  {DOC_TYPES.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
                </select>
                <label className="btn-gold h-10 px-5 text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-2">
                  <UploadCloud className="h-4 w-4" />
                  {uploadingDoc ? 'Uploading...' : 'Select Document File'}
                  <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(e) => { handleDocUpload(e.target.files?.[0]); e.target.value = ''; }} className="hidden" />
                </label>
              </div>
              {docs.length > 0 && (
                <div className="space-y-2 pt-2">
                  {docs.map((d) => (
                    <div key={String(d.id)} className="flex items-center justify-between rounded-lg bg-white border border-[#E9EDF0] px-3.5 py-2 text-xs">
                      <span className="font-semibold text-[#142C3E]">{String(d.docType)} — {String(d.fileName)}</span>
                      <span className="badge-gold">{String(d.status)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {step === 10 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="label-luxury">SEO Meta Title</label><input value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} className="input-luxury h-10 text-xs" /></div>
              <div><label className="label-luxury">Focus Keyword</label><input value={focusKeyword} onChange={(e) => setFocusKeyword(e.target.value)} className="input-luxury h-10 text-xs" /></div>
              <div className="sm:col-span-2"><label className="label-luxury">Meta Description</label><textarea rows={2} value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} className="input-luxury text-xs" /></div>
              <div className="sm:col-span-2"><label className="label-luxury">Secondary Keywords (comma-separated)</label><input value={secondaryKeywords} onChange={(e) => setSecondaryKeywords(e.target.value)} className="input-luxury h-10 text-xs" /></div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#142C3E] cursor-pointer">
              <input type="checkbox" checked={robotsIndex} onChange={(e) => setRobotsIndex(e.target.checked)} className="accent-[#087E83] h-4 w-4" />
              Allow Search Engine Indexing (Google / Bing)
            </label>

            {/* Live SERP Preview */}
            <div className="rounded-xl border border-[#E9EDF0] bg-[#F8F7F3] p-5 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted mb-1">Google Search Preview</p>
              <p className="text-xs text-[#087E83]">travelmitra.in/hotels/{name ? name.toLowerCase().replace(/\s+/g, '-') : 'your-property'}</p>
              <p className="text-lg font-semibold text-blue-800 leading-snug">{metaTitle || `${name || 'Your Property'} — Hotel Travel Mitra`}</p>
              <p className="text-xs text-[#253443] line-clamp-2">{metaDescription || description || 'Verified hotel booking, negotiated tariffs & concierge confirmation on Hotel Travel Mitra.'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Wizard Navigation */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className="btn-outline px-5 py-2.5 text-xs disabled:opacity-40"
        >
          <ArrowLeft className="h-4 w-4" /> Previous Step
        </button>

        {step < 10 ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-2 rounded-lg bg-[#087E83] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#06656a] transition-colors"
          >
            Save &amp; Next Step <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinalPublish}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C6A15B] px-7 py-2.5 text-xs font-bold uppercase tracking-wider text-[#142C3E] hover:bg-[#d8b46d] transition-colors shadow-sm"
          >
            <CheckCircle2 className="h-4 w-4" />
            {mode === 'admin' ? 'Publish Live Property' : 'Submit for Verification'}
          </button>
        )}
      </div>
    </div>
  );
}
