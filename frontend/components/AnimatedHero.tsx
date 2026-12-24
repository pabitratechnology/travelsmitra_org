'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';

const SLIDE_DURATION_MS = 6000;

const HERO_SLIDES = [
  {
    src: '/images/hero-resort.jpg',
    alt: 'Luxury coastal resort infinity pool at twilight',
    eyebrow: 'Verified Stays & Resorts',
    headlineTop: 'Find your next stay.',
    headlineBottom: 'Book with confidence.',
    subtitle: 'Handpicked hotels, beach resorts & heritage stays — transparent tariffs, zero hidden fees.',
    ctaLabel: 'Explore stays',
    ctaHref: '/hotels',
  },
  {
    src: '/images/wedding-beach.jpg',
    alt: 'Sunset beach wedding mandap on the shoreline',
    eyebrow: 'Destination Weddings',
    headlineTop: 'Your dream wedding,',
    headlineBottom: 'beautifully planned.',
    subtitle: 'Beachfront resorts in Puri & Goa, lawns, banquets & guest room blocks — verified before you book.',
    ctaLabel: 'Explore venues',
    ctaHref: '/weddings',
  },
  {
    src: '/images/dest-puri.jpg',
    alt: 'Oceanfront beachfront hotel in Puri',
    eyebrow: 'Coastal Odisha Escapes',
    headlineTop: 'One trip left this season.',
    headlineBottom: 'Make it unforgettable.',
    subtitle: 'Discover oceanfront resorts in Puri, Konark & Chilika with direct concierge quotes.',
    ctaLabel: 'View Puri stays',
    ctaHref: '/hotels?search=Puri',
  },
  {
    src: '/images/dest-konark.jpg',
    alt: 'Heritage sandstone architecture retreat in Konark',
    eyebrow: 'Banquets & Corporate MICE',
    headlineTop: 'Grand halls & retreats.',
    headlineBottom: 'Seamless event hosting.',
    subtitle: 'Ballrooms, conference halls, lawns & full catering packages tailored to your guest count.',
    ctaLabel: 'Browse banquets',
    ctaHref: '/banquets',
  },
];

export function AnimatedHero() {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, []);

  const slide = HERO_SLIDES[slideIdx];

  return (
    <section className="relative bg-[#0E1821] overflow-hidden min-h-[420px] sm:min-h-[480px] lg:min-h-[520px] flex items-center pb-24 pt-14 sm:pt-16">
      {/* Bright, Unobstructed Full-Bleed Slideshow */}
      <AnimatePresence initial={false} mode="sync">
        <motion.div
          key={slide.src}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 0.9, ease: 'easeInOut' },
            scale: { duration: 6, ease: 'easeOut' },
          }}
          className="absolute inset-0"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.src}
            alt={slide.alt}
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>

      {/* Directional Left-to-Right Scrim ONLY behind text — keeps right side vibrant & bright */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(10,18,26,0.88) 0%, rgba(10,18,26,0.68) 38%, rgba(10,18,26,0.18) 72%, rgba(10,18,26,0.08) 100%)',
        }}
      />
      {/* Subtle bottom vignette so search box blends seamlessly */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
        style={{
          background: 'linear-gradient(to top, rgba(10,18,26,0.55), transparent)',
        }}
      />

      {/* Crisp Left-Aligned Copy (Booking.com Reference Style) */}
      <div className="container-luxury relative z-10 w-full">
        <div className="max-w-xl text-left">
          <AnimatePresence initial={false} mode="wait">
            <motion.div
              key={slide.src}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-4"
            >
              <p className="text-sm sm:text-base font-medium text-white/95 tracking-wide drop-shadow-sm">
                {slide.eyebrow}
              </p>

              <h1 className="font-serif text-[34px] sm:text-5xl lg:text-[54px] font-bold leading-[1.08] tracking-tight text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.4)]">
                {slide.headlineTop}
                <br />
                {slide.headlineBottom}
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-md drop-shadow-sm">
                {slide.subtitle}
              </p>

              <div className="pt-2">
                <Link
                  href={slide.ctaHref}
                  className="inline-flex items-center justify-center rounded-md bg-[#087E83] hover:bg-[#06666A] px-6 py-3 text-sm font-bold text-white shadow-lg transition-colors"
                >
                  {slide.ctaLabel}
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Minimal Dot Indicators with >=24px Touch Targets */}
          <div className="mt-8 flex items-center gap-1">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setSlideIdx(idx)}
                aria-label={`Show slide ${idx + 1}: ${s.eyebrow}`}
                className="min-h-[24px] min-w-[24px] flex items-center justify-center"
              >
                <span
                  className={
                    idx === slideIdx
                      ? 'h-1.5 w-7 rounded-full bg-white transition-all duration-300'
                      : 'h-1.5 w-2 rounded-full bg-white/45 hover:bg-white/80 transition-all duration-300'
                  }
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
