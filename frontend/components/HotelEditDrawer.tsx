'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BedDouble, CalendarHeart, CheckCircle2, ExternalLink, FileCheck2, Globe2, Image as ImageIcon, Pencil, Plus, Save, Trash2, UploadCloud, X } from 'lucide-react';
import { dashboardService } from '@/services/catalog.service';
import { HotelGalleryManager } from '@/components/HotelGalleryManager';
import { HotelEventsManager } from '@/components/HotelEventsManager';
import { cn, formatInr } from '@/lib/utils';

type DrawerTab = 'details' | 'rooms' | 'events' | 'gallery' | 'docs' | 'seo';

export function HotelEditDrawer({
  hotelId,
  onClose,
  isAdmin = false,
}: {
  hotelId: string | null;
  onClose: () => void;
  isAdmin?: boolean;
}) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<DrawerTab>('details');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!hotelId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [hotelId, onClose]);

  // Property fields
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [checkInTime, setCheckInTime] = useState('14:00');
  const [checkOutTime, setCheckOutTime] = useState('11:00');
  const [startingPrice, setStartingPrice] = useState('');
  const [starRating, setStarRating] = useState('4');
  const [category, setCategory] = useState('LUXURY_HOTEL');
  const [policies, setPolicies] = useState('');
  const [cancellationPolicy, setCancellationPolicy] = useState('');
  const [hasWedding, setHasWedding] = useState(false);
  const [hasBanquet, setHasBanquet] = useState(false);

  // Legal docs & SEO fields
  const [docType, setDocType] = useState('GST');
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDesc, setSeoDesc] = useState('');
  const [seoFocus, setSeoFocus] = useState('');
  const [seoSecondary, setSeoSecondary] = useState('');
  const [seoIndex, setSeoIndex] = useState(true);

  // Room Category Add / Edit fields
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [roomName, setRoomName] = useState('');
  const [roomCategory, setRoomCategory] = useState('DELUXE');
  const [roomDesc, setRoomDesc] = useState('');
  const [roomWeekday, setRoomWeekday] = useState('');
  const [roomWeekend, setRoomWeekend] = useState('');
  const [roomExtraGuest, setRoomExtraGuest] = useState('0');
  const [roomInv, setRoomInv] = useState('5');
  const [roomBed, setRoomBed] = useState('1 King Bed');
  const [roomAdults, setRoomAdults] = useState('2');
  const [roomChildren, setRoomChildren] = useState('1');
  const [roomSizeSqFt, setRoomSizeSqFt] = useState('');
  const [roomAmenities, setRoomAmenities] = useState('');

  const resetRoomForm = () => {
    setEditingRoomId(null);
    setRoomName('');
    setRoomCategory('DELUXE');
    setRoomDesc('');
    setRoomWeekday('');
    setRoomWeekend('');
    setRoomExtraGuest('0');
    setRoomInv('5');
    setRoomBed('1 King Bed');
    setRoomAdults('2');
    setRoomChildren('1');
    setRoomSizeSqFt('');
    setRoomAmenities('');
  };

  // New Gallery Image fields
  const [imgUrl, setImgUrl] = useState('');
  const [imgAlt, setImgAlt] = useState('');
  const [imgCover, setImgCover] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !hotelId) return;
    setUploadingFile(true);
    setErrMsg(null);
    setFeedback(null);
    try {
      await dashboardService.uploadHotelImage(hotelId, file, imgAlt || file.name, imgCover);
      setFeedback(`Uploaded "${file.name}" to gallery via Multer.`);
      setImgAlt('');
      setImgCover(false);
      qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
    } catch (err) {
      setErrMsg((err as Error).message);
    } finally {
      setUploadingFile(false);
      e.target.value = '';
    }
  };

  const { data: detailRes } = useQuery({
    queryKey: ['hotel-manage', hotelId],
    queryFn: () => dashboardService.getHotelManageDetail(hotelId!),
    enabled: Boolean(hotelId),
  });

  const hotel = detailRes?.data;

  useEffect(() => {
    if (!hotel) return;
    setName(String(hotel.name || ''));
    setTagline(String(hotel.tagline || ''));
    setDescription(String(hotel.description || ''));
    setCity(String(hotel.city || ''));
    setStateVal(String(hotel.state || ''));
    setAddress(String(hotel.address || ''));
    setPinCode(String(hotel.pinCode || ''));
    setContactEmail(String(hotel.contactEmail || ''));
    setContactPhone(String(hotel.contactPhone || ''));
    setCheckInTime(String(hotel.checkInTime || '14:00'));
    setCheckOutTime(String(hotel.checkOutTime || '11:00'));
    setStartingPrice(String(hotel.startingPrice ?? ''));
    setStarRating(String(hotel.starRating ?? 4));
    setCategory(String(hotel.category || 'LUXURY_HOTEL'));
    setPolicies(String(hotel.policies || ''));
    setCancellationPolicy(String(hotel.cancellationPolicy || ''));
    setHasWedding(Boolean(hotel.hasWeddingFacilities));
    setHasBanquet(Boolean(hotel.hasBanquetFacilities));
    const seoObj = hotel.seo as Record<string, unknown> | null | undefined;
    setSeoTitle(String(seoObj?.metaTitle || ''));
    setSeoDesc(String(seoObj?.metaDescription || ''));
    setSeoFocus(String(seoObj?.focusKeyword || ''));
    setSeoSecondary(String(seoObj?.secondaryKeywords || ''));
    setSeoIndex(seoObj?.robotsIndex !== false);
    setFeedback(null);
    setErrMsg(null);
  }, [hotel]);

  const docReviewMut = useMutation({
    mutationFn: ({ docId, status }: { docId: string; status: string }) =>
      dashboardService.reviewHotelDocument(hotelId!, docId, { status }),
    onSuccess: (res) => {
      setFeedback(res?.message || 'Document status updated.');
      setErrMsg(null);
      qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
      qc.invalidateQueries({ queryKey: ['admin-audit-logs'] });
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  const seoMut = useMutation({
    mutationFn: () =>
      dashboardService.upsertHotelSeo(hotelId!, {
        metaTitle: seoTitle,
        metaDescription: seoDesc,
        focusKeyword: seoFocus,
        secondaryKeywords: seoSecondary,
        robotsIndex: seoIndex,
      }),
    onSuccess: () => {
      setFeedback('Property SEO metadata saved.');
      setErrMsg(null);
      qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  const handleDocUpload = async (file?: File | null) => {
    if (!file || !hotelId) return;
    setUploadingDoc(true);
    setErrMsg(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const token =
        typeof window !== 'undefined' ? window.localStorage.getItem('tm_access_token') : null;
      const fd = new FormData();
      fd.append('file', file);
      fd.append('docType', docType);
      const res = await fetch(`${apiUrl}/hotels/${hotelId}/documents/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Upload failed.');
      setFeedback(`${docType} document uploaded.`);
      qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
    } catch (e) {
      setErrMsg((e as Error).message);
    } finally {
      setUploadingDoc(false);
    }
  };

  const updateMut = useMutation({
    mutationFn: () =>
      dashboardService.updateHotel(hotelId!, {
        name,
        tagline,
        description,
        city,
        state: stateVal,
        address,
        pinCode,
        contactEmail,
        contactPhone,
        checkInTime,
        checkOutTime,
        startingPrice: Number(startingPrice) || 0,
        starRating: Number(starRating) || 4,
        category,
        policies,
        cancellationPolicy,
        hasWeddingFacilities: hasWedding,
        hasBanquetFacilities: hasBanquet,
      }),
    onSuccess: () => {
      setFeedback('Property details saved successfully.');
      setErrMsg(null);
      qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      qc.invalidateQueries({ queryKey: ['partner-hotels'] });
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  const saveRoomMut = useMutation({
    mutationFn: () => {
      const amenitiesArr = roomAmenities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const basePayload = {
        name: roomName.trim(),
        category: roomCategory,
        description: roomDesc.trim() || `${roomName.trim()} with modern hospitality amenities.`,
        maxAdults: Number(roomAdults) || 2,
        maxChildren: Number(roomChildren) || 1,
        bedConfiguration: roomBed.trim() || '1 King Bed',
        sizeSqFt: roomSizeSqFt ? Number(roomSizeSqFt) : undefined,
        amenities: amenitiesArr,
        weekdayPrice: Number(roomWeekday) || 0,
        weekendPrice: Number(roomWeekend || roomWeekday) || 0,
        extraGuestCharge: Number(roomExtraGuest) || 0,
        totalInventory: Number(roomInv) || 5,
      };
      return editingRoomId
        ? dashboardService.updateRoomType(editingRoomId, basePayload)
        : dashboardService.createRoomType({ ...basePayload, hotelId });
    },
    onSuccess: () => {
      setFeedback(editingRoomId ? 'Room category updated in database.' : 'New room category added.');
      setErrMsg(null);
      resetRoomForm();
      qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      qc.invalidateQueries({ queryKey: ['partner-hotels'] });
      qc.invalidateQueries({ queryKey: ['hotels'] });
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  const deleteRoomMut = useMutation({
    mutationFn: (id: string) => dashboardService.deleteRoomType(id),
    onSuccess: (res, id) => {
      setFeedback(res?.message || 'Room category removed.');
      setErrMsg(null);
      if (editingRoomId === id) resetRoomForm();
      qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      qc.invalidateQueries({ queryKey: ['partner-hotels'] });
      qc.invalidateQueries({ queryKey: ['hotels'] });
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  const startEditRoom = (rt: Record<string, unknown>) => {
    setEditingRoomId(String(rt.id));
    setRoomName(String(rt.name || ''));
    setRoomCategory(String(rt.category || 'DELUXE'));
    setRoomDesc(String(rt.description || ''));
    setRoomWeekday(String(rt.weekdayPrice ?? ''));
    setRoomWeekend(String(rt.weekendPrice ?? ''));
    setRoomExtraGuest(String(rt.extraGuestCharge ?? '0'));
    setRoomInv(String(rt.totalInventory ?? '5'));
    setRoomBed(String(rt.bedConfiguration || '1 King Bed'));
    setRoomAdults(String(rt.maxAdults ?? '2'));
    setRoomChildren(String(rt.maxChildren ?? '1'));
    setRoomSizeSqFt(rt.sizeSqFt ? String(rt.sizeSqFt) : '');
    let parsedAmenities = '';
    try {
      const raw = rt.amenities;
      if (Array.isArray(raw)) parsedAmenities = raw.join(', ');
      else if (typeof raw === 'string' && raw.trim().startsWith('[')) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) parsedAmenities = arr.join(', ');
      }
    } catch {
      parsedAmenities = '';
    }
    setRoomAmenities(parsedAmenities);
    setErrMsg(null);
    setFeedback(null);
  };

  const addImageMut = useMutation({
    mutationFn: () =>
      dashboardService.addHotelImage(hotelId!, {
        url: imgUrl,
        altText: imgAlt || 'Property Lobby / Room',
        isCover: imgCover,
      }),
    onSuccess: () => {
      setFeedback('Photo added to hotel gallery.');
      setImgUrl('');
      setImgAlt('');
      setImgCover(false);
      qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
    },
    onError: (e) => setErrMsg((e as Error).message),
  });

  const roomTypes = (hotel?.roomTypes as Array<Record<string, unknown>>) || [];
  const images = (hotel?.images as Array<Record<string, unknown>>) || [];
  const documents = (hotel?.documents as Array<Record<string, unknown>>) || [];

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {hotelId && (
        <div className="fixed inset-0 z-[100] !m-0 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl border-l border-ivory-deep flex flex-col"
          >
            {/* Header */}
            <div className="bg-forest-dark text-white px-6 py-5 flex items-start justify-between gap-4 border-b border-gold/30">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  Manage Property Data
                </p>
                <h2 className="font-serif text-2xl font-bold text-white mt-0.5">
                  {name || 'Loading property...'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs */}
            <div className="bg-ivory border-b border-ivory-deep px-4 flex gap-1 pt-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'details' as DrawerTab, label: 'Details' },
                { id: 'rooms' as DrawerTab, label: `Rooms (${roomTypes.length})`, icon: BedDouble },
                { id: 'gallery' as DrawerTab, label: `Gallery (${images.length})`, icon: ImageIcon },
                { id: 'docs' as DrawerTab, label: `Docs (${documents.length})`, icon: FileCheck2 },
                { id: 'events' as DrawerTab, label: 'Weddings & Events', icon: CalendarHeart },
                { id: 'seo' as DrawerTab, label: 'SEO', icon: Globe2 },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setTab(t.id);
                    setFeedback(null);
                    setErrMsg(null);
                  }}
                  className={cn(
                    'px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors',
                    tab === t.id
                      ? 'border-gold text-forest bg-white rounded-t-md'
                      : 'border-transparent text-muted hover:text-forest',
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#FAF8F4]">
              {feedback && (
                <p className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-semibold text-emerald-900 w-full">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
                </p>
              )}
              {errMsg && (
                <p className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-800">
                  {errMsg}
                </p>
              )}

              {/* TAB 1: DETAILS */}
              {tab === 'details' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateMut.mutate();
                  }}
                  className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4"
                >
                  <div>
                    <label className="label-luxury">Property Name</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} required className="input-luxury h-10" />
                  </div>
                  <div>
                    <label className="label-luxury">Tagline</label>
                    <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="input-luxury h-10" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="label-luxury">Category</label>
                      <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-luxury h-10 text-xs">
                        <option value="LUXURY_HOTEL">Luxury Hotel</option>
                        <option value="LUXURY_RESORT">Luxury Resort</option>
                        <option value="BEACH_RESORT">Beach Resort</option>
                        <option value="HERITAGE_HOTEL">Heritage Hotel</option>
                        <option value="WEDDING_RESORT">Wedding Resort</option>
                        <option value="BUSINESS_HOTEL">Business Hotel</option>
                        <option value="FAMILY_HOTEL">Family Hotel</option>
                        <option value="BUDGET_HOTEL">Budget Hotel</option>
                      </select>
                    </div>
                    <div>
                      <label className="label-luxury">Star Rating</label>
                      <select value={starRating} onChange={(e) => setStarRating(e.target.value)} className="input-luxury h-10 text-xs">
                        <option value="5">5 Star</option>
                        <option value="4">4 Star</option>
                        <option value="3">3 Star</option>
                        <option value="2">2 Star</option>
                        <option value="1">1 Star</option>
                      </select>
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label className="label-luxury mb-0">Starting Tariff (₹)</label>
                        <button
                          type="button"
                          onClick={() => setStartingPrice(startingPrice === '0' ? '4500' : '0')}
                          className="text-[10px] font-bold text-teal hover:underline"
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
                      <p className="text-[10px] text-muted mt-0.5">0 / blank = Price on Request (varies by season)</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="label-luxury">City</label>
                      <input value={city} onChange={(e) => setCity(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">State</label>
                      <input value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">PIN Code</label>
                      <input value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <div>
                    <label className="label-luxury">Full Address</label>
                    <input value={address} onChange={(e) => setAddress(e.target.value)} className="input-luxury h-10 text-xs" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">Contact Email</label>
                      <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="input-luxury h-10 text-xs" placeholder="reservations@hotel.com" />
                    </div>
                    <div>
                      <label className="label-luxury">Contact Phone</label>
                      <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="input-luxury h-10 text-xs" placeholder="+91 ..." />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">Check-In Time</label>
                      <input value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} className="input-luxury h-10 text-xs" placeholder="14:00 / 2:00 PM" />
                    </div>
                    <div>
                      <label className="label-luxury">Check-Out Time</label>
                      <input value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} className="input-luxury h-10 text-xs" placeholder="11:00 / 11:00 AM" />
                    </div>
                  </div>
                  <div>
                    <label className="label-luxury">Full Description</label>
                    <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="input-luxury text-xs" />
                  </div>
                  <div>
                    <label className="label-luxury">Property Policies &amp; House Rules</label>
                    <textarea rows={2} value={policies} onChange={(e) => setPolicies(e.target.value)} className="input-luxury text-xs" placeholder="Valid government photo ID required at check-in..." />
                  </div>
                  <div>
                    <label className="label-luxury">Cancellation &amp; Refund Policy</label>
                    <textarea rows={2} value={cancellationPolicy} onChange={(e) => setCancellationPolicy(e.target.value)} className="input-luxury text-xs" placeholder="Free cancellation up to 48 hours prior to check-in..." />
                  </div>
                  <div className="flex flex-wrap gap-5 pt-1 text-xs font-semibold text-charcoal">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hasWedding} onChange={(e) => setHasWedding(e.target.checked)} className="accent-forest h-4 w-4" />
                      Wedding Facilities Available
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={hasBanquet} onChange={(e) => setHasBanquet(e.target.checked)} className="accent-forest h-4 w-4" />
                      Banquet Halls Available
                    </label>
                  </div>
                  <button type="submit" disabled={updateMut.isPending} className="btn-gold h-10 px-6 text-xs uppercase tracking-wider">
                    <Save className="h-4 w-4" /> {updateMut.isPending ? 'Saving...' : 'Save Property Changes'}
                  </button>
                </form>
              )}

              {/* TAB 2: ROOMS & PRICING */}
              {tab === 'rooms' && (
                <div className="space-y-5">
                  <div className="space-y-3">
                    {roomTypes.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-ivory-deep bg-white p-6 text-center text-xs text-muted">
                        No room categories added yet. Use the form below to add your first room category.
                      </div>
                    ) : (
                      roomTypes.map((rt) => {
                        const isEditing = editingRoomId === String(rt.id);
                        if (isEditing) {
                          return (
                            <form
                              key={String(rt.id)}
                              onSubmit={(e) => {
                                e.preventDefault();
                                saveRoomMut.mutate();
                              }}
                              className="bg-[#FBF9F5] border-2 border-gold rounded-xl p-5 space-y-3 shadow-sm"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="font-serif text-base font-bold text-forest flex items-center gap-1.5">
                                  <Pencil className="h-4 w-4 text-gold-dark" /> Editing: {String(rt.name)}
                                </h3>
                                <button
                                  type="button"
                                  onClick={resetRoomForm}
                                  className="text-xs font-semibold text-muted hover:text-forest"
                                >
                                  Cancel
                                </button>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="label-luxury">Room Name *</label>
                                  <input required value={roomName} onChange={(e) => setRoomName(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                </div>
                                <div>
                                  <label className="label-luxury">Category</label>
                                  <select value={roomCategory} onChange={(e) => setRoomCategory(e.target.value)} className="input-luxury h-10 text-xs bg-white">
                                    <option value="DELUXE">DELUXE</option>
                                    <option value="PREMIUM">PREMIUM</option>
                                    <option value="EXECUTIVE">EXECUTIVE</option>
                                    <option value="SUITE">SUITE</option>
                                    <option value="PRESIDENTIAL_SUITE">PRESIDENTIAL SUITE</option>
                                    <option value="VILLA">VILLA</option>
                                  </select>
                                </div>
                                <div>
                                  <label className="label-luxury">Weekday Tariff (₹) *</label>
                                  <input required type="number" min={0} value={roomWeekday} onChange={(e) => setRoomWeekday(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                </div>
                                <div>
                                  <label className="label-luxury">Weekend Tariff (₹)</label>
                                  <input type="number" min={0} value={roomWeekend} onChange={(e) => setRoomWeekend(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                </div>
                                <div>
                                  <label className="label-luxury">Bed Configuration</label>
                                  <input value={roomBed} onChange={(e) => setRoomBed(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label className="label-luxury">Total Units</label>
                                    <input type="number" min={1} value={roomInv} onChange={(e) => setRoomInv(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                  </div>
                                  <div>
                                    <label className="label-luxury">Size (sq.ft)</label>
                                    <input type="number" min={0} value={roomSizeSqFt} onChange={(e) => setRoomSizeSqFt(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                  </div>
                                </div>
                                <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                                  <div>
                                    <label className="label-luxury">Max Adults</label>
                                    <input type="number" min={1} value={roomAdults} onChange={(e) => setRoomAdults(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                  </div>
                                  <div>
                                    <label className="label-luxury">Max Children</label>
                                    <input type="number" min={0} value={roomChildren} onChange={(e) => setRoomChildren(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                  </div>
                                  <div>
                                    <label className="label-luxury">Extra Guest (₹)</label>
                                    <input type="number" min={0} value={roomExtraGuest} onChange={(e) => setRoomExtraGuest(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                  </div>
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="label-luxury">Room Amenities (comma-separated)</label>
                                  <input value={roomAmenities} onChange={(e) => setRoomAmenities(e.target.value)} className="input-luxury h-10 text-xs bg-white" />
                                </div>
                                <div className="sm:col-span-2">
                                  <label className="label-luxury">Room Description</label>
                                  <textarea rows={2} value={roomDesc} onChange={(e) => setRoomDesc(e.target.value)} className="input-luxury text-xs bg-white" />
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                <button type="submit" disabled={saveRoomMut.isPending} className="btn-gold h-9 px-5 text-xs uppercase tracking-wider">
                                  <Save className="h-3.5 w-3.5" />
                                  {saveRoomMut.isPending ? 'Saving...' : 'Save Room Changes'}
                                </button>
                                <button type="button" onClick={resetRoomForm} className="h-9 rounded-lg border border-ivory-deep bg-white px-4 text-xs font-semibold text-muted hover:text-forest">
                                  Cancel
                                </button>
                              </div>
                            </form>
                          );
                        }
                        return (
                          <div
                            key={String(rt.id)}
                            className="bg-white border border-ivory-deep rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="badge-gold">{String(rt.category)}</span>
                                {rt.sizeSqFt ? (
                                  <span className="text-[11px] font-semibold text-muted">
                                    {String(rt.sizeSqFt)} sq.ft
                                  </span>
                                ) : null}
                              </div>
                              <p className="font-serif text-lg font-bold text-forest">{String(rt.name)}</p>
                              <p className="text-xs text-muted">
                                {String(rt.bedConfiguration)} · {String(rt.totalInventory)} units · Up to {String(rt.maxAdults)} adults, {String(rt.maxChildren ?? 1)} child
                              </p>
                              {rt.description ? (
                                <p className="text-[11px] text-charcoal/80 line-clamp-2">{String(rt.description)}</p>
                              ) : null}
                            </div>
                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                              <div className="text-left sm:text-right">
                                <p className="font-serif text-xl font-bold text-forest">
                                  {formatInr(rt.weekdayPrice as number)}
                                </p>
                                <p className="text-[11px] text-muted">
                                  Weekend: {formatInr(rt.weekendPrice as number)}
                                  {Number(rt.extraGuestCharge || 0) > 0
                                    ? ` · Extra: ${formatInr(rt.extraGuestCharge as number)}`
                                    : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => startEditRoom(rt)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-forest/20 bg-ivory px-2.5 py-1.5 text-[11px] font-semibold text-forest hover:bg-forest hover:text-white transition"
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
                                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-600 hover:text-white transition disabled:opacity-50"
                                >
                                  <Trash2 className="h-3 w-3" /> Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {!editingRoomId && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveRoomMut.mutate();
                    }}
                    className="bg-white border border-gold/40 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-1.5">
                        {editingRoomId ? (
                          <>
                            <Pencil className="h-4 w-4 text-gold-dark" /> Edit Room Category
                          </>
                        ) : (
                          <>
                            <Plus className="h-4 w-4 text-gold-dark" /> Add Room Category
                          </>
                        )}
                      </h3>
                      {editingRoomId && (
                        <button
                          type="button"
                          onClick={resetRoomForm}
                          className="text-xs font-semibold text-muted hover:text-forest"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="label-luxury">Room Name *</label>
                        <input required value={roomName} onChange={(e) => setRoomName(e.target.value)} placeholder="e.g. Presidential Ocean Suite" className="input-luxury h-10 text-xs" />
                      </div>
                      <div>
                        <label className="label-luxury">Category</label>
                        <select value={roomCategory} onChange={(e) => setRoomCategory(e.target.value)} className="input-luxury h-10 text-xs">
                          <option value="DELUXE">DELUXE</option>
                          <option value="PREMIUM">PREMIUM</option>
                          <option value="EXECUTIVE">EXECUTIVE</option>
                          <option value="SUITE">SUITE</option>
                          <option value="PRESIDENTIAL_SUITE">PRESIDENTIAL SUITE</option>
                          <option value="VILLA">VILLA</option>
                        </select>
                      </div>
                      <div>
                        <label className="label-luxury">Weekday Tariff (₹) *</label>
                        <input required type="number" min={0} value={roomWeekday} onChange={(e) => setRoomWeekday(e.target.value)} placeholder="e.g. 5500" className="input-luxury h-10 text-xs" />
                      </div>
                      <div>
                        <label className="label-luxury">Weekend Tariff (₹)</label>
                        <input type="number" min={0} value={roomWeekend} onChange={(e) => setRoomWeekend(e.target.value)} placeholder="e.g. 6800" className="input-luxury h-10 text-xs" />
                      </div>
                      <div>
                        <label className="label-luxury">Bed Configuration</label>
                        <input value={roomBed} onChange={(e) => setRoomBed(e.target.value)} placeholder="e.g. 1 King Bed" className="input-luxury h-10 text-xs" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="label-luxury">Total Units</label>
                          <input type="number" min={1} value={roomInv} onChange={(e) => setRoomInv(e.target.value)} className="input-luxury h-10 text-xs" />
                        </div>
                        <div>
                          <label className="label-luxury">Size (sq.ft)</label>
                          <input type="number" min={0} value={roomSizeSqFt} onChange={(e) => setRoomSizeSqFt(e.target.value)} placeholder="420" className="input-luxury h-10 text-xs" />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                        <div>
                          <label className="label-luxury">Max Adults</label>
                          <input type="number" min={1} value={roomAdults} onChange={(e) => setRoomAdults(e.target.value)} className="input-luxury h-10 text-xs" />
                        </div>
                        <div>
                          <label className="label-luxury">Max Children</label>
                          <input type="number" min={0} value={roomChildren} onChange={(e) => setRoomChildren(e.target.value)} className="input-luxury h-10 text-xs" />
                        </div>
                        <div>
                          <label className="label-luxury">Extra Guest (₹)</label>
                          <input type="number" min={0} value={roomExtraGuest} onChange={(e) => setRoomExtraGuest(e.target.value)} className="input-luxury h-10 text-xs" />
                        </div>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="label-luxury">Room Amenities (comma-separated)</label>
                        <input value={roomAmenities} onChange={(e) => setRoomAmenities(e.target.value)} placeholder="Sea View, Balcony, Wi-Fi, Bathtub, Breakfast Included" className="input-luxury h-10 text-xs" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="label-luxury">Room Description</label>
                        <textarea rows={2} value={roomDesc} onChange={(e) => setRoomDesc(e.target.value)} placeholder="Spacious suite overlooking the coastline with private balcony..." className="input-luxury text-xs" />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="submit" disabled={saveRoomMut.isPending} className="btn-primary h-9 px-5 text-xs uppercase tracking-wider">
                        <Save className="h-3.5 w-3.5" />
                        {saveRoomMut.isPending
                          ? 'Saving...'
                          : editingRoomId
                          ? 'Save Room Changes'
                          : 'Add Room Category'}
                      </button>
                      {editingRoomId && (
                        <button type="button" onClick={resetRoomForm} className="h-9 rounded-lg border border-ivory-deep px-4 text-xs font-semibold text-muted hover:text-forest">
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                  )}
                </div>
              )}

              {/* TAB 3: LOBBY & GALLERY PHOTOS — SIZED & POSITIONABLE */}
              {tab === 'gallery' && hotelId && (
                <HotelGalleryManager
                  hotelId={hotelId}
                  images={images}
                  onFeedback={(msg) => {
                    setFeedback(msg);
                    setErrMsg(null);
                  }}
                  onError={(msg) => setErrMsg(msg)}
                />
              )}

              {/* TAB 4: LEGAL VERIFICATION DOCUMENTS */}
              {tab === 'docs' && hotelId && (
                <div className="space-y-5">
                  <div className="bg-white border border-gold/40 rounded-xl p-5 space-y-3">
                    <h3 className="font-serif text-lg font-bold text-forest">Upload Verification Document</h3>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <select value={docType} onChange={(e) => setDocType(e.target.value)} className="input-luxury h-10 text-xs sm:w-56">
                        <option value="GST">GST Certificate</option>
                        <option value="PAN">PAN Card</option>
                        <option value="TRADE_LICENSE">Trade License</option>
                        <option value="BUSINESS_REG">Business Registration</option>
                        <option value="BANK_PROOF">Bank Proof</option>
                        <option value="AUTH_LETTER">Authorization Letter</option>
                      </select>
                      <label className="btn-gold h-10 px-5 text-xs uppercase tracking-wider cursor-pointer inline-flex items-center gap-2">
                        <UploadCloud className="h-4 w-4" />
                        {uploadingDoc ? 'Uploading...' : 'Upload PDF / Image'}
                        <input type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(e) => { handleDocUpload(e.target.files?.[0]); e.target.value = ''; }} className="hidden" />
                      </label>
                    </div>
                  </div>

                  {documents.length === 0 ? (
                    <p className="text-xs text-muted bg-white border border-ivory-deep rounded-xl p-6 text-center">
                      No legal verification documents uploaded yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {documents.map((doc) => {
                        const docId = String(doc.id);
                        const st = String(doc.status || 'PENDING');
                        return (
                          <div key={docId} className="bg-white border border-ivory-deep rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-forest">{String(doc.docType)}</span>
                                <span className={cn(
                                  'rounded px-2 py-0.5 text-[10px] font-bold uppercase',
                                  st === 'VERIFIED' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : st === 'REJECTED' ? 'bg-red-50 text-red-700 border border-red-200'
                                    : 'bg-amber-50 text-amber-800 border border-amber-200',
                                )}>{st}</span>
                              </div>
                              <a href={String(doc.fileUrl)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-gold-dark hover:underline">
                                {String(doc.fileName)} <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                            {isAdmin && (
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => docReviewMut.mutate({ docId, status: 'VERIFIED' })}
                                  className="rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                                >
                                  Verify
                                </button>
                                <button
                                  type="button"
                                  onClick={() => docReviewMut.mutate({ docId, status: 'REJECTED' })}
                                  className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-100"
                                >
                                  Reject
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: PROPERTY SEO */}
              {tab === 'events' && hotelId && (
                <HotelEventsManager hotelId={hotelId} />
              )}

              {tab === 'seo' && hotelId && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    seoMut.mutate();
                  }}
                  className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4"
                >
                  <div>
                    <label className="label-luxury">SEO Meta Title</label>
                    <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="input-luxury h-10 text-xs" placeholder={`${name} | Hotel Travel Mitra`} />
                  </div>
                  <div>
                    <label className="label-luxury">Meta Description</label>
                    <textarea rows={3} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} className="input-luxury text-xs" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="label-luxury">Focus Keyword</label>
                      <input value={seoFocus} onChange={(e) => setSeoFocus(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                    <div>
                      <label className="label-luxury">Secondary Keywords</label>
                      <input value={seoSecondary} onChange={(e) => setSeoSecondary(e.target.value)} className="input-luxury h-10 text-xs" />
                    </div>
                  </div>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input type="checkbox" checked={seoIndex} onChange={(e) => setSeoIndex(e.target.checked)} className="accent-forest h-4 w-4" />
                    Allow Search Engine Indexing (Google / Bing)
                  </label>
                  <div className="rounded-lg bg-[#F8F7F3] border border-ivory-deep p-4 space-y-0.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Google Preview</p>
                    <p className="text-base font-semibold text-blue-800">{seoTitle || `${name} — Hotel Travel Mitra`}</p>
                    <p className="text-xs text-charcoal line-clamp-2">{seoDesc || description}</p>
                  </div>
                  <button type="submit" disabled={seoMut.isPending} className="btn-gold h-10 px-6 text-xs uppercase tracking-wider">
                    <Save className="h-4 w-4" /> {seoMut.isPending ? 'Saving...' : 'Save SEO Settings'}
                  </button>
                </form>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
