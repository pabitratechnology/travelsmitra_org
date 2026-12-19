'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GripVertical,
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

  // Multi-file upload queue state (each photo has its own type, label & cover flag)
  const [selectedFiles, setSelectedFiles] = useState<
    Array<{
      id: string;
      file: File;
      previewUrl: string;
      typeId: string;
      label: string;
      isCover: boolean;
    }>
  >([]);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [uploadPct, setUploadPct] = useState<number>(0);
  const [uploading, setUploading] = useState(false);

  // Drag-to-reorder state
  const [draggedImgId, setDraggedImgId] = useState<string | null>(null);
  const [dragOverImgId, setDragOverImgId] = useState<string | null>(null);

  // URL upload state
  const [imgUrl, setImgUrl] = useState('');

  useEffect(() => {
    setDisplayOrder(String(images.length + 1));
  }, [images.length]);

  useEffect(() => {
    return () => {
      selectedFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [selectedFiles]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['hotel-manage', hotelId] });
    qc.invalidateQueries({ queryKey: ['admin-hotels'] });
    qc.invalidateQueries({ queryKey: ['partner-hotels'] });
    qc.invalidateQueries({ queryKey: ['hotels'] });
  };

  const handleFilesPick = (fileList?: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const valid: Array<{
      id: string;
      file: File;
      previewUrl: string;
      typeId: string;
      label: string;
      isCover: boolean;
    }> = [];
    for (const file of Array.from(fileList)) {
      if (!/^image\/(jpeg|jpg|png|webp)$/.test(file.type)) {
        onError(`Skipped "${file.name}" — please choose JPG, PNG, or WEBP.`);
        continue;
      }
      if (file.size > 8 * 1024 * 1024) {
        onError(`Skipped "${file.name}" — file size must be under 8 MB.`);
        continue;
      }
      valid.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        typeId: selectedType.id,
        label: customLabel.trim() || selectedType.alt,
        isCover: false,
      });
    }
    if (valid.length > 0) {
      setSelectedFiles((prev) => {
        const merged = [...prev, ...valid];
        if (isCover && !merged.some((m) => m.isCover) && merged[0]) {
          merged[0].isCover = true;
        }
        return merged;
      });
    }
  };

  const handleUploadConfirm = async () => {
    if (selectedFiles.length === 0) return;
    setUploading(true);
    setUploadPct(0);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const token =
        typeof window !== 'undefined' ? window.localStorage.getItem('tm_access_token') : null;
      const baseOrder = Number(displayOrder) || images.length + 1;

      for (let i = 0; i < selectedFiles.length; i++) {
        setUploadProgress(`Uploading ${i + 1} of ${selectedFiles.length}...`);
        setUploadPct(Math.round(((i + 0.5) / selectedFiles.length) * 100));
        const item = selectedFiles[i];
        const fd = new FormData();
        fd.append('file', item.file);
        fd.append('altText', item.label.trim() || selectedType.alt);
        fd.append('isCover', item.isCover ? 'true' : 'false');
        fd.append('displayOrder', String(baseOrder + i));

        const res = await fetch(`${apiUrl}/hotels/${hotelId}/images/upload`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: fd,
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json?.message || `Upload failed on photo ${i + 1}.`);
        setUploadPct(Math.round(((i + 1) / selectedFiles.length) * 100));
      }

      onFeedback(`Uploaded ${selectedFiles.length} photo(s) successfully.`);
      selectedFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
      setSelectedFiles([]);
      setIsCover(false);
      refresh();
    } catch (err) {
      onError((err as Error).message);
    } finally {
      setUploading(false);
      setUploadProgress(null);
      setUploadPct(0);
    }
  };

  const handleDragReorder = async (targetImgId: string) => {
    if (!draggedImgId || draggedImgId === targetImgId) {
      setDraggedImgId(null);
      setDragOverImgId(null);
      return;
    }
    const fromIdx = images.findIndex((i) => String(i.id) === draggedImgId);
    const toIdx = images.findIndex((i) => String(i.id) === targetImgId);
    if (fromIdx === -1 || toIdx === -1) return;

    const reordered = [...images];
    const [moved] = reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, moved);

    setDraggedImgId(null);
    setDragOverImgId(null);

    try {
      await Promise.all(
        reordered.map((img, idx) =>
          dashboardService.updateHotelImage(hotelId, String(img.id), {
            displayOrder: idx + 1,
          }),
        ),
      );
      onFeedback('Gallery photo order updated.');
      refresh();
    } catch (err) {
      onError((err as Error).message || 'Failed to reorder photos.');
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

        {/* Multi-Photo Drag-and-Drop / Click Zone with Per-Photo Controls */}
        {selectedFiles.length > 0 && (
          <div className="space-y-3 rounded-xl border border-ivory-deep bg-[#FBF9F5] p-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-forest">
                Queued Photos ({selectedFiles.length}) — Customize label, angle &amp; cover per photo
              </span>
              {uploadProgress && (
                <span className="font-bold text-[#087E83]">{uploadProgress} ({uploadPct}%)</span>
              )}
            </div>
            {uploading && (
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full bg-[#087E83] transition-all duration-300"
                  style={{ width: `${uploadPct}%` }}
                />
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {selectedFiles.map((item, idx) => (
                <div key={item.id} className="rounded-xl overflow-hidden bg-white border border-ivory-deep shadow-sm">
                  <div className="relative aspect-[16/9] bg-forest">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.previewUrl} alt={item.file.name} className="h-full w-full object-cover" />
                    <span className="absolute top-1.5 left-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      #{idx + 1} · {(item.file.size / 1024).toFixed(0)} KB
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        URL.revokeObjectURL(item.previewUrl);
                        setSelectedFiles((prev) => prev.filter((x) => x.id !== item.id));
                      }}
                      className="absolute top-1.5 right-1.5 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
                    >
                      ✕
                    </button>
                  </div>
                  <div className="p-2.5 space-y-2">
                    <select
                      value={item.typeId}
                      onChange={(e) => {
                        const found = PHOTO_TYPES.find((t) => t.id === e.target.value);
                        setSelectedFiles((prev) =>
                          prev.map((x) =>
                            x.id === item.id
                              ? { ...x, typeId: e.target.value, label: found ? found.alt : x.label }
                              : x,
                          ),
                        );
                      }}
                      className="w-full rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-semibold text-forest"
                    >
                      {PHOTO_TYPES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <input
                      value={item.label}
                      onChange={(e) =>
                        setSelectedFiles((prev) =>
                          prev.map((x) => (x.id === item.id ? { ...x, label: e.target.value } : x)),
                        )
                      }
                      placeholder="Photo Label / Angle Title"
                      className="w-full rounded-lg border border-slate-200 px-2 py-1 text-[11px] text-charcoal"
                    />
                    <div className="flex items-center justify-between pt-0.5">
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-forest cursor-pointer">
                        <input
                          type="radio"
                          name="batch-cover"
                          checked={item.isCover}
                          onChange={() =>
                            setSelectedFiles((prev) =>
                              prev.map((x) => ({ ...x, isCover: x.id === item.id })),
                            )
                          }
                          className="accent-forest"
                        />
                        Cover Photo
                      </label>
                      <div className="flex items-center gap-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedFiles((prev) => {
                                const copy = [...prev];
                                [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                return copy;
                              })
                            }
                            className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-forest hover:bg-slate-100"
                            title="Move earlier"
                          >
                            ←
                          </button>
                        )}
                        {idx < selectedFiles.length - 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedFiles((prev) => {
                                const copy = [...prev];
                                [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                                return copy;
                              })
                            }
                            className="rounded border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-forest hover:bg-slate-100"
                            title="Move later"
                          >
                            →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={uploading}
                onClick={handleUploadConfirm}
                className="btn-gold h-10 px-6 text-xs uppercase tracking-wider"
              >
                <CheckCircle2 className="h-4 w-4" />
                {uploading ? (uploadProgress || 'Uploading...') : `Upload All ${selectedFiles.length} Photo(s)`}
              </button>
              <button
                type="button"
                onClick={() => {
                  selectedFiles.forEach((item) => URL.revokeObjectURL(item.previewUrl));
                  setSelectedFiles([]);
                }}
                className="btn-outline h-10 px-4 text-xs"
              >
                Clear All
              </button>
            </div>
          </div>
        )}

        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFilesPick(e.dataTransfer.files);
          }}
          className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gold/50 bg-[#FAF8F4] px-4 py-6 text-center cursor-pointer hover:border-gold hover:bg-ivory transition-colors"
        >
          <UploadCloud className="h-7 w-7 text-gold-dark mb-1.5" />
          <p className="text-sm font-bold text-forest">
            Drag &amp; drop multiple photos here, or click to select many at once
          </p>
          <p className="text-[11px] text-muted mt-1">
            Select 1 or 10+ JPG, PNG, or WEBP photos at once · Max 8 MB each
          </p>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              handleFilesPick(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>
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
                  draggable
                  onDragStart={() => setDraggedImgId(id)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverImgId !== id) setDragOverImgId(id);
                  }}
                  onDragLeave={() => setDragOverImgId(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDragReorder(id);
                  }}
                  onDragEnd={() => {
                    setDraggedImgId(null);
                    setDragOverImgId(null);
                  }}
                  className={cn(
                    'rounded-xl overflow-hidden bg-white border shadow-sm cursor-grab active:cursor-grabbing transition-all',
                    cover ? 'border-gold ring-1 ring-gold/40' : 'border-ivory-deep',
                    dragOverImgId === id && 'ring-2 ring-[#087E83] scale-[1.01]',
                    draggedImgId === id && 'opacity-50',
                  )}
                >
                  <div className="relative aspect-[16/10] w-full bg-forest overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={String(img.url)}
                      alt={String(img.altText || 'Photo')}
                      className="h-full w-full object-cover pointer-events-none"
                    />
                    <span
                      className={cn(
                        'absolute top-2 left-2 rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider shadow-sm',
                        cover ? 'bg-gold text-white' : 'bg-black/65 text-white',
                      )}
                    >
                      {cover ? '★ Cover' : `#${idx + 1}`}
                    </span>
                    <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
                      <GripVertical className="h-3 w-3" /> Drag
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
