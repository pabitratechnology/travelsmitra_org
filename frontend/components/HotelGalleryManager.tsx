'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ImagePlus,
  Link2,
  Star,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { dashboardService } from '@/services/catalog.service';
import { cn } from '@/lib/utils';

const PHOTO_TYPES = [
  { id: 'EXTERIOR', label: 'Cover / Exterior', alt: 'Main Exterior View', ratio: '16:9 · 1600×900 px' },
  { id: 'LOBBY', label: 'Lobby & Reception', alt: 'Lobby & Reception', ratio: '4:3 · 1200×900 px' },
  { id: 'ROOMS', label: 'Rooms & Suites', alt: 'Deluxe Room & Suite', ratio: '4:3 · 1200×900 px' },
  { id: 'POOL', label: 'Pool & Grounds', alt: 'Pool & Garden Grounds', ratio: '16:9 · 1600×900 px' },
  { id: 'EVENTS', label: 'Events & Dining', alt: 'Banquet Hall & Dining', ratio: '16:9 · 1600×900 px' },
  { id: 'AMENITY', label: 'Bathroom & Amenities', alt: 'Guest Amenities & Bath', ratio: '4:3 · 1000×750 px' },
];

export function HotelGalleryManager({
  hotelId,
  images,
  onFeedback,
  onError,
}: {
  hotelId: string;
  images: Array<Record<string, unknown>>;
  onFeedback: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const qc = useQueryClient();
  const [selectedType, setSelectedType] = useState(PHOTO_TYPES[0]);
  const [customLabel, setCustomLabel] = useState(PHOTO_TYPES[0].alt);
  const [displayOrder, setDisplayOrder] = useState(String(images.length + 1));
  const [isCover, setIsCover] = useState(images.length === 0);

  // Live file preview state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imgDims, setImgDims] = useState<{ w: number; h: number } | null>(null);
  const [uploading, setUploading] = useState(false);

  // URL upload state
  const [imgUrl, setImgUrl] = useState('');

  useEffect(() => {
    setDisplayOrder(String(images.length + 1));
  }, [images.length]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
    qc.invalidateQueries({ queryKey: ['admin-hotels'] });
    qc.invalidateQueries({ queryKey: ['partner-hotels'] });
    qc.invalidateQueries({ queryKey: ['hotels'] });
  };

  const handleFilePick = (file?: File | null) => {
    if (!file) return;
    if (!/^image\/(jpeg|jpg|png|webp)$/.test(file.type)) {
      onError('Please choose a JPG, PNG, or WEBP image file.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      onError('File size must be under 8 MB.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(url);
    setImgDims(null);

    const probe = new window.Image();
    probe.onload = () => setImgDims({ w: probe.naturalWidth, h: probe.naturalHeight });
    probe.src = url;
  };

  const handleUploadConfirm = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const token =
        typeof window !== 'undefined' ? window.localStorage.getItem('tm_access_token') : null;
      const fd = new FormData();
      fd.append('file', selectedFile);
      fd.append('altText', customLabel.trim() || selectedType.alt);
      fd.append('isCover', isCover ? 'true' : 'false');
      fd.append('displayOrder', String(Number(displayOrder) || 0));

      const res = await fetch(`${apiUrl}/hotels/${hotelId}/images/upload`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.message || 'Upload failed.');

      onFeedback(`Uploaded "${customLabel.trim() || selectedType.alt}" successfully.`);
      setSelectedFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setImgDims(null);
      setIsCover(false);
      refresh();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const addUrlMut = useMutation({
    mutationFn: () =>
      dashboardService.addHotelImage(hotelId, {
        url: imgUrl.trim(),
        altText: customLabel.trim() || selectedType.alt,
        isCover,
        displayOrder: Number(displayOrder) || 0,
      }),
    onSuccess: () => {
      onFeedback('Photo URL added to gallery.');
      setImgUrl('');
      setIsCover(false);
      refresh();
    },
    onError: (e) => onError((e as Error).message),
  });

  const updateImgMut = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: { isCover?: boolean; displayOrder?: number } }) =>
      dashboardService.updateHotelImage(hotelId, id, payload),
    onSuccess: (res) => {
      onFeedback(res?.message || 'Photo updated.');
      refresh();
    },
    onError: (e) => onError((e as Error).message),
  });

  const deleteImgMut = useMutation({
    mutationFn: (id: string) => dashboardService.deleteHotelImage(hotelId, id),
    onSuccess: () => {
      onFeedback('Photo removed from gallery.');
      refresh();
    },
    onError: (e) => onError((e as Error).message),
  });

  return (
    <div className="space-y-5">
      {/* 1. Upload Composer with Photo Type, Sizing & Live Preview */}
      <div className="bg-white border border-gold/40 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
            <ImagePlus className="h-4 w-4 text-gold-dark" /> Upload Properly Sized Photo
          </h3>
          <span className="rounded-full bg-ivory border border-ivory-deep px-2.5 py-0.5 text-[10px] font-bold text-forest">
            Recommended: {selectedType.ratio}
          </span>
        </div>

        {/* Photo Type / Position Cards */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
            1. Select Photo Type &amp; Placement
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PHOTO_TYPES.map((t) => {
              const active = selectedType.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setSelectedType(t);
                    setCustomLabel(t.alt);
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
        </div>

        {/* Label, Position Order & Cover toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-7">
            <label className="label-luxury">Photo Label / Angle Title</label>
            <input
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              placeholder="e.g. Grand Marble Lobby"
              className="input-luxury h-9 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label-luxury">Position #</label>
            <input
              type="number"
              min={1}
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              className="input-luxury h-9 text-xs"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-forest cursor-pointer h-9">
              <input
                type="checkbox"
                checked={isCover}
                onChange={(e) => setIsCover(e.target.checked)}
                className="accent-forest h-4 w-4"
              />
              Set as Cover
            </label>
          </div>
        </div>

        {/* Drag-and-Drop / Click Zone with Live Aspect Preview */}
        {previewUrl && selectedFile ? (
          <div className="space-y-3">
            <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-forest border border-ivory-deep">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
              <span className="absolute top-2.5 left-2.5 rounded-md bg-black/70 px-2.5 py-1 text-[10px] font-bold text-white">
                Preview ({selectedType.label})
              </span>
              {imgDims && (
                <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/70 px-2.5 py-1 text-[10px] font-mono font-bold text-amber-300">
                  {imgDims.w} × {imgDims.h} px · {(selectedFile.size / 1024).toFixed(0)} KB
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={uploading}
                onClick={handleUploadConfirm}
                className="btn-gold h-10 px-6 text-xs uppercase tracking-wider"
              >
                <CheckCircle2 className="h-4 w-4" />
                {uploading ? 'Uploading...' : 'Upload & Save Photo'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(null);
                  setImgDims(null);
                }}
                className="btn-outline h-10 px-4 text-xs"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFilePick(e.dataTransfer.files?.[0]);
            }}
            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gold/50 bg-[#FAF8F4] px-4 py-8 text-center cursor-pointer hover:border-gold hover:bg-ivory transition-colors"
          >
            <UploadCloud className="h-8 w-8 text-gold-dark mb-2" />
            <p className="text-sm font-bold text-forest">
              Drag &amp; drop photo here, or click to browse
            </p>
            <p className="text-[11px] text-muted mt-1">
              JPG, PNG, or WEBP · Max 8 MB · Auto-cropped cleanly into 16:10 cards &amp; 16:9 hero banners
            </p>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => handleFilePick(e.target.files?.[0])}
              className="hidden"
            />
          </label>
        )}
      </div>

      {/* 2. Uniform Sized & Positionable Gallery Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-forest">
            Uploaded Gallery ({images.length})
          </h3>
          <span className="text-[11px] text-muted">Cover photo appears first on search &amp; hero</span>
        </div>

        {images.length === 0 ? (
          <p className="text-xs text-muted bg-white border border-ivory-deep rounded-xl p-6 text-center">
            No custom photos uploaded yet. Upload your Exterior, Lobby, Rooms, Pool, and Event photos above.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {images.map((img, idx) => {
              const id = String(img.id);
              const cover = Boolean(img.isCover);
              const order = Number(img.displayOrder ?? idx + 1);
              return (
                <div
                  key={id}
                  className={cn(
                    'rounded-xl overflow-hidden bg-white border shadow-sm',
                    cover ? 'border-gold ring-1 ring-gold/40' : 'border-ivory-deep',
                  )}
                >
                  <div className="relative aspect-[16/10] w-full bg-forest overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={String(img.url)}
                      alt={String(img.altText || 'Photo')}
                      className="h-full w-full object-cover"
                    />
                    <span
                      className={cn(
                        'absolute top-2 left-2 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm',
                        cover ? 'bg-gold text-white' : 'bg-black/65 text-white',
                      )}
                    >
                      {cover ? '★ Cover' : `#${idx + 1}`}
                    </span>
                    <span className="absolute bottom-2 left-2 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-medium text-white truncate max-w-[85%]">
                      {String(img.altText || 'Property Photo')}
                    </span>
                  </div>

                  <div className="p-2.5 flex items-center justify-between gap-2 bg-[#FAF8F4]">
                    <div className="flex items-center gap-1">
                      {!cover && (
                        <button
                          type="button"
                          onClick={() => updateImgMut.mutate({ id, payload: { isCover: true } })}
                          className="inline-flex items-center gap-1 rounded border border-gold/50 bg-white px-2 py-1 text-[10px] font-bold text-gold-dark hover:bg-gold hover:text-white transition-colors"
                        >
                          <Star className="h-3 w-3" /> Set Cover
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => updateImgMut.mutate({ id, payload: { displayOrder: Math.max(0, order - 1) } })}
                        aria-label="Move earlier"
                        className="p-1 rounded border border-ivory-deep bg-white text-forest hover:border-gold"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateImgMut.mutate({ id, payload: { displayOrder: order + 1 } })}
                        aria-label="Move later"
                        className="p-1 rounded border border-ivory-deep bg-white text-forest hover:border-gold"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteImgMut.mutate(id)}
                      aria-label="Delete photo"
                      className="inline-flex items-center gap-1 rounded border border-red-200 bg-red-50 px-2 py-1 text-[10px] font-bold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3 w-3" /> Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Optional URL Upload */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          addUrlMut.mutate();
        }}
        className="bg-white border border-ivory-deep rounded-xl p-4 space-y-2.5"
      >
        <p className="text-xs font-bold text-forest flex items-center gap-1.5">
          <Link2 className="h-3.5 w-3.5 text-gold-dark" /> Or Add Photo via External URL
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            required
            value={imgUrl}
            onChange={(e) => setImgUrl(e.target.value)}
            placeholder="https://... or /images/luxury-suite.jpg"
            className="input-luxury h-9 text-xs flex-1"
          />
          <button
            type="submit"
            disabled={addUrlMut.isPending}
            className="btn-primary h-9 px-4 text-xs uppercase tracking-wider shrink-0"
          >
            Add URL
          </button>
        </div>
      </form>
    </div>
  );
}
