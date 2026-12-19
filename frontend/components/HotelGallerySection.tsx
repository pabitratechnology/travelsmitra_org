'use client';

import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Images, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getFallbackHotelImage } from '@/components/HotelCard';

type AngleCategory = 'ALL' | 'EXTERIOR' | 'LOBBY' | 'ROOMS' | 'POOL' | 'EVENTS';

interface GalleryItem {
  url: string;
  alt: string;
  category: Exclude<AngleCategory, 'ALL'>;
  angleLabel: string;
}

const ANGLE_TABS: Array<{ id: AngleCategory; label: string }> = [
  { id: 'ALL', label: 'All Photos' },
  { id: 'EXTERIOR', label: 'Exterior & Views' },
  { id: 'LOBBY', label: 'Lobby & Interiors' },
  { id: 'ROOMS', label: 'Rooms & Suites' },
  { id: 'POOL', label: 'Pool & Grounds' },
  { id: 'EVENTS', label: 'Events & Dining' },
];

function classifyImage(alt: string, index: number): {
  category: Exclude<AngleCategory, 'ALL'>;
  angleLabel: string;
} {
  const a = alt.toLowerCase();
  if (a.includes('lobby') || a.includes('reception') || a.includes('lounge') || a.includes('interior')) {
    return { category: 'LOBBY', angleLabel: 'Lobby & Reception' };
  }
  if (a.includes('room') || a.includes('suite') || a.includes('bed') || a.includes('deluxe')) {
    return { category: 'ROOMS', angleLabel: 'Rooms & Suites' };
  }
  if (a.includes('pool') || a.includes('garden') || a.includes('lawn') || a.includes('beach')) {
    return { category: 'POOL', angleLabel: 'Pool & Grounds' };
  }
  if (a.includes('wedding') || a.includes('banquet') || a.includes('hall') || a.includes('dining') || a.includes('restaurant')) {
    return { category: 'EVENTS', angleLabel: 'Events & Dining' };
  }
  if (index === 0) return { category: 'EXTERIOR', angleLabel: 'Main Exterior View' };
  return { category: 'EXTERIOR', angleLabel: 'Property View' };
}

export function HotelGallerySection({
  hotelName,
  city,
  category,
  hasWeddingFacilities,
  images,
}: {
  hotelName: string;
  city: string;
  category: string;
  hasWeddingFacilities?: boolean;
  images?: Array<{ url: string; altText?: string | null }>;
}) {
  const [activeAngle, setActiveAngle] = useState<AngleCategory>('ALL');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const allPhotos: GalleryItem[] = useMemo(() => {
    const uploaded: GalleryItem[] = (images || []).map((img, idx) => {
      const meta = classifyImage(img.altText || '', idx);
      return {
        url: img.url,
        alt: img.altText || `${hotelName} — ${meta.angleLabel}`,
        category: meta.category,
        angleLabel: meta.angleLabel,
      };
    });

    const complementaryAngles: GalleryItem[] = [
      {
        url: getFallbackHotelImage(city, category),
        alt: `${hotelName} — Exterior & destination view`,
        category: 'EXTERIOR',
        angleLabel: 'Exterior View',
      },
      {
        url: '/images/dest-bhubaneswar.jpg',
        alt: `${hotelName} — Grand entrance & lobby ambiance`,
        category: 'LOBBY',
        angleLabel: 'Lobby & Entrance',
      },
      {
        url: '/images/luxury-suite.jpg',
        alt: `${hotelName} — Guest room & suite interior`,
        category: 'ROOMS',
        angleLabel: 'Rooms & Suites',
      },
      {
        url: '/images/hero-resort.jpg',
        alt: `${hotelName} — Poolside & outdoor grounds`,
        category: 'POOL',
        angleLabel: 'Pool & Grounds',
      },
      {
        url: hasWeddingFacilities ? '/images/wedding-beach.jpg' : '/images/banquet-hall.jpg',
        alt: `${hotelName} — Events, banquet & dining space`,
        category: 'EVENTS',
        angleLabel: hasWeddingFacilities ? 'Wedding & Event Lawn' : 'Banquet & Dining',
      },
    ];

    const usedUrls = new Set(uploaded.map((u) => u.url));
    const merged = [...uploaded];
    for (const item of complementaryAngles) {
      if (!usedUrls.has(item.url)) {
        merged.push(item);
        usedUrls.add(item.url);
      }
    }
    return merged;
  }, [images, hotelName, city, category, hasWeddingFacilities]);

  const filtered = useMemo(
    () => (activeAngle === 'ALL' ? allPhotos : allPhotos.filter((p) => p.category === activeAngle)),
    [allPhotos, activeAngle],
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % filtered.length));
      if (e.key === 'ArrowLeft') setLightboxIdx((i) => (i === null ? null : (i - 1 + filtered.length) % filtered.length));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightboxIdx, filtered.length]);

  const openPhoto = (idx: number) => setLightboxIdx(idx);

  return (
    <div id="gallery" className="scroll-mt-36 space-y-4">
      {/* Angle Filter Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Images className="h-4 w-4 text-gold-dark" />
          <h2 className="font-serif text-xl sm:text-2xl font-semibold text-forest">
            Property Photo Angles ({allPhotos.length})
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {ANGLE_TABS.map((tab) => {
            const count =
              tab.id === 'ALL'
                ? allPhotos.length
                : allPhotos.filter((p) => p.category === tab.id).length;
            if (tab.id !== 'ALL' && count === 0) return null;
            const active = tab.id === activeAngle;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveAngle(tab.id)}
                className={cn(
                  'rounded-full px-3 py-1 text-[11px] font-bold border transition-colors',
                  active
                    ? 'bg-forest text-white border-forest'
                    : 'bg-white text-charcoal border-ivory-deep hover:border-gold',
                )}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Angle Mosaic Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {filtered.slice(0, 5).map((photo, idx) => (
          <button
            key={photo.url + idx}
            type="button"
            onClick={() => openPhoto(idx)}
            className={cn(
              'group relative rounded-xl overflow-hidden bg-forest text-left focus:outline-none',
              idx === 0 && filtered.length >= 3
                ? 'col-span-2 row-span-2 h-64 sm:h-80'
                : 'h-32 sm:h-[154px]',
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.url}
              alt={photo.alt}
              loading={idx === 0 ? 'eager' : 'lazy'}
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-2.5 left-2.5 rounded-md bg-black/60 backdrop-blur-sm px-2 py-0.5 text-[10px] font-bold text-white">
              {photo.angleLabel}
            </span>
            <span className="absolute top-2.5 right-2.5 h-7 w-7 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Expand className="h-3.5 w-3.5" />
            </span>
            {idx === 4 && filtered.length > 5 && (
              <div className="absolute inset-0 bg-black/55 flex items-center justify-center text-white text-sm font-bold">
                +{filtered.length - 5} more
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Full-Screen Lightbox with Thumbnails */}
      {lightboxIdx !== null && filtered[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[120] bg-black/92 flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Close gallery"
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative flex items-center justify-center w-full max-w-5xl flex-1 min-h-0">
            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-0 sm:left-2 h-10 w-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 z-10"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx + 1) % filtered.length);
                  }}
                  aria-label="Next photo"
                  className="absolute right-0 sm:right-2 h-10 w-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 z-10"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={filtered[lightboxIdx].url}
              alt={filtered[lightboxIdx].alt}
              onClick={(e) => e.stopPropagation()}
              onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
              onTouchEnd={(e) => {
                if (touchStartX === null) return;
                const endX = e.changedTouches[0]?.clientX ?? touchStartX;
                const diff = touchStartX - endX;
                if (Math.abs(diff) > 40) {
                  setLightboxIdx((prev) =>
                    prev === null
                      ? null
                      : diff > 0
                      ? (prev + 1) % filtered.length
                      : (prev - 1 + filtered.length) % filtered.length,
                  );
                }
                setTouchStartX(null);
              }}
              className="max-h-[74vh] max-w-[90vw] rounded-xl object-contain shadow-2xl select-none"
            />
          </div>

          <div className="mt-4 text-center space-y-3" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs text-white/90 font-medium">
              <span className="font-bold text-amber-300">{filtered[lightboxIdx].angleLabel}</span>
              {' · '}
              {lightboxIdx + 1} / {filtered.length}
            </p>
            <div className="flex items-center justify-center gap-2 overflow-x-auto max-w-[90vw] pb-1">
              {filtered.map((p, idx) => (
                <button
                  key={p.url + idx}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className={cn(
                    'h-12 w-16 rounded-md overflow-hidden border-2 shrink-0 transition-all',
                    idx === lightboxIdx ? 'border-amber-300 opacity-100 scale-105' : 'border-transparent opacity-55 hover:opacity-90',
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt={p.alt} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
