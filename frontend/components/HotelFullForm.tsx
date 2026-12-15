'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUp,
  Building2,
  CheckCircle2,
  Clock,
  FileText,
  Hotel,
  ImagePlus,
  MapPin,
  Plus,
  Sparkles,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { catalogService, dashboardService } from '@/services/catalog.service';
import { cn } from '@/lib/utils';

const PRESET_FACILITIES = [
  'Free WiFi',
  'Swimming Pool',
  'Spa & Wellness',
  'Free Parking',
  'Restaurant',
  'Free Breakfast',
  'Gym / Fitness',
  'Airport Transfer',
  'Banquet Hall',
  'Conference Hall',
  'Room Service',
  'Sea View',
  'Private Beach',
  'AC Rooms',
  'Family Rooms',
  'Kids Play Area',
];

const PHOTO_TYPES = [
  { id: 'EXTERIOR', label: 'Cover / Exterior', alt: 'Main Exterior View', ratio: '16:9 · 1600×900 px' },
  { id: 'LOBBY', label: 'Lobby & Reception', alt: 'Lobby & Reception', ratio: '4:3 · 1200×900 px' },
  { id: 'ROOMS', label: 'Rooms & Suites', alt: 'Deluxe Room & Suite', ratio: '4:3 · 1200×900 px' },
  { id: 'POOL', label: 'Pool & Grounds', alt: 'Pool & Garden Grounds', ratio: '16:9 · 1600×900 px' },
  { id: 'EVENTS', label: 'Events & Dining', alt: 'Banquet Hall & Dining', ratio: '16:9 · 1600×900 px' },
  { id: 'AMENITY', label: 'Bathroom & Amenities', alt: 'Guest Amenities & Bath', ratio: '4:3 · 1000×750 px' },
];

interface QueuedPhoto {
  uid: string;
  file: File;
  previewUrl: string;
  altText: string;
  typeLabel: string;
  isCover: boolean;
  dims?: string;
}

export function HotelFullForm({
  mode,
  onSuccess,
}: {
  mode: 'admin' | 'partner';
  onSuccess?: (message: string) => void;
}) {
  const qc = useQueryClient();

  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [category, setCategory] = useState('LUXURY_HOTEL');
  const [starRating, setStarRating] = useState('4');
  const [startingPrice, setStartingPrice] = useState('');

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Puri');
  const [stateVal, setStateVal] = useState('Odisha');
  const [pinCode, setPinCode] = useState('752001');
  const [country, setCountry] = useState('India');

  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [checkInTime, setCheckInTime] = useState('14:00');
  const [checkOutTime, setCheckOutTime] = useState('11:00');

  const [description, setDescription] = useState('');
  const [policies, setPolicies] = useState('');
  const [cancellationPolicy, setCancellationPolicy] = useState('');
  const [nearbyText, setNearbyText] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');

  const [facilities, setFacilities] = useState<string[]>(['Free WiFi', 'Free Parking', 'Room Service']);
  const [customFacility, setCustomFacility] = useState('');

  const [hasWedding, setHasWedding] = useState(false);
  const [hasBanquet, setHasBanquet] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);

  // Queued multi-angle photos uploaded right after hotel creation
  const [photoType, setPhotoType] = useState(PHOTO_TYPES[0]);
  const [photoLabel, setPhotoLabel] = useState(PHOTO_TYPES[0].alt);
  const [queuedPhotos, setQueuedPhotos] = useState<QueuedPhoto[]>([]);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);

  const queueFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (!/^image\/(jpeg|jpg|png|webp)$/.test(file.type)) {
        setErrMsg(`Skipped "${file.name}" — only JPG, PNG, or WEBP allowed.`);
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        setErrMsg(`Skipped "${file.name}" — file must be under 8 MB.`);
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      const uid = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const entry: QueuedPhoto = {
        uid,
        file,
        previewUrl,
        altText: photoLabel.trim() || photoType.alt,
        typeLabel: photoType.label,
        isCover: false,
      };
      setQueuedPhotos((prev) => {
        const next = [...prev, { ...entry, isCover: prev.length === 0 }];
        return next;
      });
      const probe = new window.Image();
      probe.onload = () => {
        setQueuedPhotos((prev) =>
          prev.map((p) =>
            p.uid === uid ? { ...p, dims: `${probe.naturalWidth}×${probe.naturalHeight} px` } : p,
          ),
        );
      };
      probe.src = previewUrl;
    });
  };

  const setQueuedCover = (uid: string) => {
    setQueuedPhotos((prev) => prev.map((p) => ({ ...p, isCover: p.uid === uid })));
  };

  const moveQueuedPhoto = (idx: number, dir: -1 | 1) => {
    setQueuedPhotos((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeQueuedPhoto = (uid: string) => {
    setQueuedPhotos((prev) => {
      const target = prev.find((p) => p.uid === uid);
      if (target) URL.revokeObjectURL(target.previewUrl);
      const next = prev.filter((p) => p.uid !== uid);
      if (next.length > 0 && !next.some((p) => p.isCover)) {
        next[0] = { ...next[0], isCover: true };
      }
      return next;
    });
  };

  const { data: destinationsRes } = useQuery({
    queryKey: ['destinations'],
    queryFn: () => catalogService.getDestinations(),
  });

  const toggleFacility = (label: string) => {
    setFacilities((prev) =>
      prev.includes(label) ? prev.filter((f) => f !== label) : [...prev, label],
    );
  };

  const addCustomFacility = () => {
    const val = customFacility.trim();
    if (!val) return;
    if (!facilities.includes(val)) setFacilities((prev) => [...prev, val]);
    setCustomFacility('');
  };

  const resetForm = () => {
    setName('');
    setTagline('');
    setAddress('');
    setStartingPrice('');
    setContactEmail('');
    setContactPhone('');
    setDescription('');
    setPolicies('');
    setCancellationPolicy('');
    setNearbyText('');
    setCoverImageUrl('');
    setHasWedding(false);
    setHasBanquet(false);
    setIsFeatured(false);
    setQueuedPhotos((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.previewUrl));
      return [];
    });
    setUploadProgress(null);
  };

  const createMut = useMutation({
    mutationFn: async () => {
      const nearbyAttractions = nearbyText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const basePayload = {
        name: name.trim(),
        tagline: tagline.trim() || undefined,
        destinationId: destinationId || undefined,
        category,
        starRating: Number(starRating) || 4,
        startingPrice: Number(startingPrice) || 0,
        address: address.trim() || `${city.trim()}, ${stateVal.trim()}`,
        city: city.trim(),
        state: stateVal.trim(),
        pinCode: pinCode.trim() || '751001',
        country: country.trim() || 'India',
        contactEmail: contactEmail.trim() || undefined,
        contactPhone: contactPhone.trim() || undefined,
        checkInTime: checkInTime.trim() || '14:00',
        checkOutTime: checkOutTime.trim() || '11:00',
        description: description.trim(),
        policies: policies.trim() || undefined,
        cancellationPolicy: cancellationPolicy.trim() || undefined,
        nearbyAttractions,
        facilities,
        hasWeddingFacilities: hasWedding,
        hasBanquetFacilities: hasBanquet,
      };

      const res =
        mode === 'admin'
          ? await dashboardService.createAdminHotel({
              ...basePayload,
              coverImageUrl: coverImageUrl.trim() || undefined,
              isFeatured,
            })
          : await dashboardService.createHotel(basePayload);

      const newHotelId = String((res?.data as { id?: string } | undefined)?.id || '');
      if (newHotelId && queuedPhotos.length > 0) {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
        const token =
          typeof window !== 'undefined' ? window.localStorage.getItem('tm_access_token') : null;
        for (let i = 0; i < queuedPhotos.length; i++) {
          const qp = queuedPhotos[i];
          setUploadProgress(`Uploading photo ${i + 1} of ${queuedPhotos.length} (${qp.typeLabel})...`);
          const fd = new FormData();
          fd.append('file', qp.file);
          fd.append('altText', qp.altText);
          fd.append('isCover', qp.isCover ? 'true' : 'false');
          fd.append('displayOrder', String(i + 1));
          await fetch(`${apiUrl}/hotels/${newHotelId}/images/upload`, {
            method: 'POST',
            headers: token ? { Authorization: `Bearer ${token}` } : {},
            body: fd,
          });
        }
        setUploadProgress(null);
      }

      return { res, photoCount: queuedPhotos.length };
    },
    onSuccess: ({ res, photoCount }) => {
      const baseMsg =
        res?.message ||
        (mode === 'admin'
          ? 'Hotel added and published live!'
          : 'Property submitted for admin review.');
      const msg =
        photoCount > 0
          ? `${baseMsg} ${photoCount} angle-tagged photo${photoCount > 1 ? 's' : ''} uploaded.`
          : baseMsg;
      setSuccessMsg(msg);
      setErrMsg(null);
      resetForm();
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      qc.invalidateQueries({ queryKey: ['partner-hotels'] });
      qc.invalidateQueries({ queryKey: ['partner-overview'] });
      qc.invalidateQueries({ queryKey: ['hotels'] });
      onSuccess?.(msg);
    },
    onError: (e) => {
      setUploadProgress(null);
      setErrMsg((e as Error).message || 'Failed to save hotel.');
      setSuccessMsg(null);
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        createMut.mutate();
      }}
      className="space-y-5"
    >
      {successMsg && (
        <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 w-full">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {successMsg}
        </div>
      )}
      {errMsg && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-800">
          {errMsg}
        </div>
      )}

      {/* 1. Basic Information */}
      <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4">
        <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
          <Building2 className="h-4 w-4 text-gold-dark" /> 1. Basic Property Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="label-luxury">Hotel / Resort Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bayview Heritage Resort" className="input-luxury h-10 text-xs" />
          </div>
          <div>
            <label className="label-luxury">Destination *</label>
            <select
              required={mode === 'partner'}
              value={destinationId}
              onChange={(e) => setDestinationId(e.target.value)}
              className="input-luxury h-10 text-xs"
            >
              <option value="">{mode === 'admin' ? 'Auto-match by city' : 'Select destination...'}</option>
              {(destinationsRes?.data || []).map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}, {d.state}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="label-luxury">Tagline (Optional)</label>
          <input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Oceanfront serenity with grand wedding lawns" className="input-luxury h-10 text-xs" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="label-luxury">Category *</label>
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
              <label className="label-luxury mb-0">Starting Tariff (₹ / night)</label>
              <button
                type="button"
                onClick={() => setStartingPrice(startingPrice === '0' ? '4500' : '0')}
                className="text-[10px] font-bold text-teal hover:underline"
              >
                {startingPrice === '0' || !startingPrice ? 'Enter Custom Price' : 'Set Price on Request'}
              </button>
            </div>
            <input
              type="number"
              min={0}
              value={startingPrice}
              onChange={(e) => setStartingPrice(e.target.value)}
              placeholder="0 = Price on Request (varies by season)"
              className="input-luxury h-10 text-xs mt-1"
            />
            <p className="text-[10px] text-muted mt-1">
              Leave 0 or blank for <strong>Price on Request</strong>. Tariffs vary by dates, season &amp; meal plan.
            </p>
          </div>
        </div>
      </div>

      {/* 2. Location & Address */}
      <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4">
        <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
          <MapPin className="h-4 w-4 text-gold-dark" /> 2. Location &amp; Address
        </h3>
        <div>
          <label className="label-luxury">Full Street Address *</label>
          <input required value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Marine Drive Road, Near Landmark..." className="input-luxury h-10 text-xs" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="label-luxury">City *</label>
            <input required value={city} onChange={(e) => setCity(e.target.value)} className="input-luxury h-10 text-xs" />
          </div>
          <div>
            <label className="label-luxury">State *</label>
            <input required value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="input-luxury h-10 text-xs" />
          </div>
          <div>
            <label className="label-luxury">PIN Code *</label>
            <input required value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="input-luxury h-10 text-xs" />
          </div>
          <div>
            <label className="label-luxury">Country</label>
            <input value={country} onChange={(e) => setCountry(e.target.value)} className="input-luxury h-10 text-xs" />
          </div>
        </div>
        <div>
          <label className="label-luxury">Nearby Attractions (comma-separated)</label>
          <input value={nearbyText} onChange={(e) => setNearbyText(e.target.value)} placeholder="Golden Beach (0.5 km), Jagannath Temple (3 km), Konark Sun Temple (35 km)" className="input-luxury h-10 text-xs" />
        </div>
      </div>

      {/* 3. Contact & Timings */}
      <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4">
        <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
          <Clock className="h-4 w-4 text-gold-dark" /> 3. Contact &amp; Check-in Timings
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="label-luxury">Property Contact Email</label>
            <input type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} placeholder="reservations@property.in" className="input-luxury h-10 text-xs" />
          </div>
          <div>
            <label className="label-luxury">Property Contact Phone</label>
            <input value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+91 98XXXXXXXX" className="input-luxury h-10 text-xs" />
          </div>
          <div>
            <label className="label-luxury">Check-In Time</label>
            <input value={checkInTime} onChange={(e) => setCheckInTime(e.target.value)} placeholder="14:00" className="input-luxury h-10 text-xs" />
          </div>
          <div>
            <label className="label-luxury">Check-Out Time</label>
            <input value={checkOutTime} onChange={(e) => setCheckOutTime(e.target.value)} placeholder="11:00" className="input-luxury h-10 text-xs" />
          </div>
        </div>
      </div>

      {/* 4. Description, Policies & Image */}
      <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4">
        <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
          <FileText className="h-4 w-4 text-gold-dark" /> 4. Description, Policies &amp; Cover Photo
        </h3>
        <div>
          <label className="label-luxury">Full Description *</label>
          <textarea required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the property ambiance, views, rooms, dining, and celebration spaces..." className="input-luxury text-xs" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="label-luxury">Property Policies &amp; House Rules</label>
            <textarea rows={2} value={policies} onChange={(e) => setPolicies(e.target.value)} placeholder="Valid photo ID required at check-in..." className="input-luxury text-xs" />
          </div>
          <div>
            <label className="label-luxury">Cancellation &amp; Refund Policy</label>
            <textarea rows={2} value={cancellationPolicy} onChange={(e) => setCancellationPolicy(e.target.value)} placeholder="Free cancellation up to 48 hours before arrival..." className="input-luxury text-xs" />
          </div>
        </div>
        <div>
          <label className="label-luxury">Or Cover Image URL (Optional)</label>
          <input value={coverImageUrl} onChange={(e) => setCoverImageUrl(e.target.value)} placeholder="/images/dest-puri.jpg or https://..." className="input-luxury h-10 text-xs" />
        </div>
      </div>

      {/* 4B. Multi-Angle Photo Uploader (Uploaded Immediately With Property) */}
      <div className="bg-white border border-gold/40 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
            <ImagePlus className="h-4 w-4 text-gold-dark" /> Property Photos — Angles, Sizing &amp; Positioning
          </h3>
          <span className="rounded-full bg-ivory border border-ivory-deep px-2.5 py-0.5 text-[10px] font-bold text-forest">
            Recommended: {photoType.ratio}
          </span>
        </div>

        {/* Select Photo Type / Angle */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {PHOTO_TYPES.map((t) => {
            const active = photoType.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setPhotoType(t);
                  setPhotoLabel(t.alt);
                }}
                className={cn(
                  'text-left rounded-lg border p-2.5 transition-all',
                  active
                    ? 'bg-forest text-white border-forest shadow-sm'
                    : 'bg-ivory/60 text-charcoal border-ivory-deep hover:border-gold',
                )}
              >
                <p className="text-xs font-bold leading-tight">{t.label}</p>
                <p className={cn('text-[10px] mt-0.5', active ? 'text-amber-300' : 'text-muted')}>
                  {t.ratio}
                </p>
              </button>
            );
          })}
        </div>

        <input
          value={photoLabel}
          onChange={(e) => setPhotoLabel(e.target.value)}
          placeholder="Photo angle label (e.g. Front Sea View, Grand Lobby, Deluxe Suite)"
          className="input-luxury h-9 text-xs"
        />

        {/* Drag & Drop / Multi-file Upload Box */}
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            queueFiles(e.dataTransfer.files);
          }}
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gold/50 bg-[#FAF8F4] px-4 py-6 text-center cursor-pointer hover:border-gold hover:bg-ivory transition-colors"
        >
          <UploadCloud className="h-7 w-7 text-gold-dark mb-1.5" />
          <p className="text-xs sm:text-sm font-bold text-forest">
            Drag &amp; drop photos here, or click to select multiple files
          </p>
          <p className="text-[11px] text-muted mt-1">
            JPG, PNG, WEBP · Max 8 MB each · Tagged as <strong>{photoType.label}</strong>
          </p>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              queueFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>

        {/* Queued Photos Preview Grid */}
        {queuedPhotos.length > 0 && (
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-forest">
              Queued Photos ({queuedPhotos.length}) — will upload automatically when you submit:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {queuedPhotos.map((qp, idx) => (
                <div
                  key={qp.uid}
                  className={cn(
                    'rounded-xl overflow-hidden bg-white border shadow-sm',
                    qp.isCover ? 'border-gold ring-1 ring-gold/40' : 'border-ivory-deep',
                  )}
                >
                  <div className="relative aspect-[16/10] w-full bg-forest overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={qp.previewUrl} alt={qp.altText} className="h-full w-full object-cover" />
                    <span
                      className={cn(
                        'absolute top-2 left-2 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase',
                        qp.isCover ? 'bg-gold text-white' : 'bg-black/65 text-white',
                      )}
                    >
                      {qp.isCover ? '★ Cover' : `#${idx + 1}`}
                    </span>
                    {qp.dims && (
                      <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-mono text-amber-300">
                        {qp.dims}
                      </span>
                    )}
                    <span className="absolute bottom-2 left-2 rounded bg-black/65 px-1.5 py-0.5 text-[9px] font-semibold text-white truncate max-w-[60%]">
                      {qp.altText}
                    </span>
                  </div>
                  <div className="p-2 flex items-center justify-between gap-1 bg-[#FAF8F4]">
                    <div className="flex items-center gap-1">
                      {!qp.isCover && (
                        <button
                          type="button"
                          onClick={() => setQueuedCover(qp.uid)}
                          className="inline-flex items-center gap-0.5 rounded border border-gold/50 bg-white px-1.5 py-0.5 text-[10px] font-bold text-gold-dark"
                        >
                          <Star className="h-2.5 w-2.5" /> Cover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => moveQueuedPhoto(idx, -1)}
                        aria-label="Move earlier"
                        className="p-1 rounded border border-ivory-deep bg-white text-forest"
                      >
                        <ArrowUp className="h-2.5 w-2.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveQueuedPhoto(idx, 1)}
                        aria-label="Move later"
                        className="p-1 rounded border border-ivory-deep bg-white text-forest"
                      >
                        <ArrowDown className="h-2.5 w-2.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeQueuedPhoto(qp.uid)}
                      aria-label="Remove photo"
                      className="p-1 rounded border border-red-200 bg-red-50 text-red-700"
                    >
                      <Trash2 className="h-2.5 w-2.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 5. Facilities & Flags */}
      <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4">
        <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-gold-dark" /> 5. Facilities &amp; Event Readiness
        </h3>
        <div className="flex flex-wrap gap-2">
          {PRESET_FACILITIES.map((label) => {
            const active = facilities.includes(label);
            return (
              <button
                key={label}
                type="button"
                onClick={() => toggleFacility(label)}
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-bold border transition-colors',
                  active
                    ? 'bg-forest text-white border-forest'
                    : 'bg-ivory text-charcoal border-ivory-deep hover:border-gold',
                )}
              >
                {active ? '✓ ' : '+ '}
                {label}
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <input
            value={customFacility}
            onChange={(e) => setCustomFacility(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addCustomFacility();
              }
            }}
            placeholder="Add custom facility (e.g. Helipad, Rooftop Café)..."
            className="input-luxury h-9 text-xs flex-1"
          />
          <button
            type="button"
            onClick={addCustomFacility}
            className="btn-outline h-9 px-3.5 text-xs shrink-0"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </div>

        <div className="flex flex-wrap gap-5 pt-2 border-t border-ivory-deep text-xs font-semibold text-charcoal">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={hasWedding} onChange={(e) => setHasWedding(e.target.checked)} className="accent-forest h-4 w-4" />
            Wedding Facilities Available
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={hasBanquet} onChange={(e) => setHasBanquet(e.target.checked)} className="accent-forest h-4 w-4" />
            Banquet Halls Available
          </label>
          {mode === 'admin' && (
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-forest h-4 w-4" />
              Mark as Featured
            </label>
          )}
        </div>
      </div>

      {uploadProgress && (
        <p className="text-xs font-bold text-forest bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
          {uploadProgress}
        </p>
      )}

      <button
        type="submit"
        disabled={createMut.isPending}
        className="btn-gold h-11 px-8 text-xs uppercase tracking-widest w-full sm:w-auto"
      >
        <Hotel className="h-4 w-4" />
        {createMut.isPending
          ? uploadProgress || 'Saving Property...'
          : mode === 'admin'
            ? `Add & Publish Hotel${queuedPhotos.length > 0 ? ` (${queuedPhotos.length} Photos)` : ''}`
            : `Submit Property for Approval${queuedPhotos.length > 0 ? ` (${queuedPhotos.length} Photos)` : ''}`}
      </button>
    </form>
  );
}
