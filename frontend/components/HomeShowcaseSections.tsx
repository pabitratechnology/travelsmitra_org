'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Building2,
  CalendarHeart,
  Check,
  CheckCircle2,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { dashboardService } from '@/services/catalog.service';

/* ------------------------------------------------------------------ */
/* 1. FULL-BLEED LIGHT "ON-THE-GO MOBILE" SECTION (EXACT REFERENCE)   */
/* ------------------------------------------------------------------ */
export function MobileAppPromoSection() {
  const [contact, setContact] = useState('');
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [phoneTab, setPhoneTab] = useState<'explore' | 'hotels' | 'weddings'>('explore');

  const handleNotify = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = contact.trim();
    if (!val || submitting) return;
    setSubmitting(true);
    try {
      const isEmail = val.includes('@');
      await dashboardService.createUserSupportTicket({
        contactName: 'Mobile App Early Access',
        contactEmail: isEmail ? val : 'app-waitlist@travelmitra.in',
        contactPhone: isEmail ? 'Not provided' : val,
        category: 'General Question',
        priority: 'NORMAL',
        subject: 'Mobile App Early Access Request',
        message: `User requested early access link for Hotel Travel Mitra Mobile App: ${val}`,
      });
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  const phoneCard =
    phoneTab === 'hotels'
      ? {
          img: '/images/dest-bhubaneswar.jpg',
          title: 'Bhubaneswar Luxury Stays',
          sub: '5★ Business & Airport Hotels',
          cta: 'Browse Hotels',
          href: '/hotels?search=Bhubaneswar',
        }
      : phoneTab === 'weddings'
        ? {
            img: '/images/wedding-beach.jpg',
            title: 'Destination Wedding Lawns',
            sub: 'Puri, Konark & Goa Resorts',
            cta: 'Explore Venues',
            href: '/weddings',
          }
        : {
            img: '/images/dest-puri.jpg',
            title: 'Puri Coastal Resort',
            sub: 'Beachfront · Wedding Lawn',
            cta: '1-Tap Enquire',
            href: '/hotels?search=Puri',
          };

  return (
    <section className="relative bg-[#FCFBF8] border-y border-ivory-deep/70 py-16 lg:py-24 overflow-hidden">
      {/* Subtle drifting pale bokeh circles */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute left-[18%] top-12 h-3.5 w-3.5 rounded-full bg-amber-900/15"
      />
      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute right-[12%] top-20 h-4 w-4 rounded-full bg-amber-900/15"
      />
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute left-[46%] bottom-10 h-3.5 w-3.5 rounded-full bg-amber-900/15"
      />

      <div className="container-luxury relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* LEFT COPY */}
        <div className="lg:col-span-6 space-y-5 max-w-xl">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] font-bold text-[#142C3E] leading-[1.12] tracking-tight">
            Looking for an astounding on-the-go experience?
          </h2>
          <p className="text-sm sm:text-base text-muted">
            Our app is coming soon to PlayStore &amp; AppStore!
          </p>

          {/* Store Badges */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center gap-2.5 rounded-lg bg-[#0B0F14] px-4 py-2.5 text-white shadow-md">
              <span className="text-base leading-none">▶</span>
              <span className="text-left leading-tight">
                <span className="block text-[8px] uppercase tracking-wider text-white/75">Coming Soon On</span>
                <span className="block text-xs font-bold">Google Play</span>
              </span>
            </div>
            <div className="inline-flex items-center gap-2.5 rounded-lg bg-[#0B0F14] px-4 py-2.5 text-white shadow-md">
              <span className="text-base leading-none"></span>
              <span className="text-left leading-tight">
                <span className="block text-[8px] uppercase tracking-wider text-white/75">Coming Soon On</span>
                <span className="block text-xs font-bold">App Store</span>
              </span>
            </div>
          </div>

          {/* Early Access Input + Orange Button */}
          <form onSubmit={handleNotify} className="flex flex-col sm:flex-row gap-2.5 pt-2 max-w-md">
            <input
              type="text"
              value={contact}
              onChange={(e) => {
                setContact(e.target.value);
                setSent(false);
              }}
              placeholder="Enter email or mobile for instant link"
              className="flex-1 h-11 rounded-lg border border-ivory-deep bg-white px-4 text-xs sm:text-sm text-charcoal shadow-sm focus:border-[#B84514] focus:outline-none focus:ring-2 focus:ring-[#B84514]/15"
            />
            <button
              type="submit"
              disabled={submitting}
              className="h-11 rounded-lg bg-[#B84514] hover:bg-[#9E390E] px-6 text-xs font-bold text-white shadow-md shrink-0 transition-colors disabled:opacity-60"
            >
              {submitting ? 'Sending...' : sent ? 'Saved ✓' : 'Send Link'}
            </button>
          </form>

          {sent ? (
            <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" /> Saved! We&apos;ll notify <strong>{contact}</strong> when the app launches.
            </p>
          ) : (
            <p className="text-xs text-muted inline-flex items-center gap-2 flex-wrap">
              <span className="text-emerald-700 font-semibold">✓ Free Android &amp; iOS</span>
              <span>·</span>
              <span className="text-[#B84514] font-semibold">Direct Concierge Quote Alerts</span>
            </p>
          )}
        </div>

        {/* RIGHT FLOATING SMARTPHONE */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="relative flex flex-col items-center">
            {/* Solid Warm Orange Circle Behind Right Side of Phone */}
            <motion.div
              animate={{ scale: [1, 1.04, 1] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -right-12 top-1/2 -translate-y-1/2 h-40 w-40 rounded-full bg-[#F17A34]"
            />

            {/* Tiny Decorative Leaves on Bottom Left / Right */}
            <svg
              viewBox="0 0 36 36"
              className="pointer-events-none absolute -left-8 bottom-6 h-8 w-8 text-emerald-600"
              aria-hidden
            >
              <path d="M4,30 C6,14 16,6 28,6 C26,20 18,28 4,30 Z" fill="currentColor" opacity="0.9" />
              <path d="M18,32 C20,22 26,18 34,18 C32,26 26,32 18,32 Z" fill="#10B981" opacity="0.85" />
            </svg>
            <svg
              viewBox="0 0 28 28"
              className="pointer-events-none absolute -right-7 bottom-7 h-6 w-6 text-emerald-600"
              aria-hidden
            >
              <path d="M6,24 C8,10 16,4 24,4 C22,16 14,22 6,24 Z" fill="currentColor" opacity="0.9" />
            </svg>

            <motion.div
              animate={{ y: [0, -9, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 w-[235px] sm:w-[250px] rounded-[34px] bg-[#101828] p-2 shadow-[0_28px_55px_-16px_rgba(16,24,40,0.4)]"
            >
              <div className="mx-auto mb-1.5 h-3.5 w-20 rounded-full bg-black" />
              <div className="rounded-[26px] bg-white p-3 space-y-2.5 text-left">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#142C3E]">
                    <span className="h-4 w-4 rounded bg-[#B84514] text-white text-[9px] font-bold flex items-center justify-center">
                      T
                    </span>
                    Hotel Travel Mitra
                  </span>
                  <span className="rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[8px] font-bold">
                    Live Desk
                  </span>
                </div>

                <div className="rounded-xl bg-gradient-to-r from-[#F97316] to-[#F59E0B] p-2.5 text-white">
                  <p className="text-[7px] font-bold uppercase tracking-wider text-white/90">Direct Concierge Access</p>
                  <p className="text-[11px] font-bold leading-snug mt-0.5">
                    Connect with Verified Hotels &amp; Venues
                  </p>
                </div>

                <div className="rounded-xl border border-ivory-deep bg-[#FAF9F7] p-2 space-y-1.5">
                  <div className="relative h-16 rounded-lg overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={phoneCard.img} alt={phoneCard.title} className="h-full w-full object-cover" />
                    <span className="absolute top-1 right-1 rounded bg-white/95 px-1.5 py-0.5 text-[8px] font-bold text-[#142C3E] inline-flex items-center gap-0.5">
                      <Star className="h-2 w-2 fill-amber-400 text-amber-400" /> Verified
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-[#142C3E] truncate">{phoneCard.title}</p>
                      <p className="text-[8px] text-muted truncate">{phoneCard.sub}</p>
                    </div>
                  </div>
                  <Link
                    href={phoneCard.href}
                    className="block w-full rounded-md bg-[#B84514] hover:bg-[#9E390E] py-1.5 text-center text-[9px] font-bold text-white transition-colors"
                  >
                    {phoneCard.cta}
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[8px] font-bold text-center">
                  <span className="rounded-md bg-orange-50 text-[#B84514] py-1">290+ Stays</span>
                  <span className="rounded-md bg-emerald-50 text-emerald-700 py-1">30 Districts</span>
                </div>

                <div className="flex items-center justify-around pt-1.5 border-t border-ivory-deep text-[8px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setPhoneTab('explore')}
                    className={cn('inline-flex flex-col items-center', phoneTab === 'explore' ? 'text-[#B84514] font-bold' : 'text-muted')}
                  >
                    <Search className="h-3 w-3" /> Home
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhoneTab('hotels')}
                    className={cn('inline-flex flex-col items-center', phoneTab === 'hotels' ? 'text-[#B84514] font-bold' : 'text-muted')}
                  >
                    <Building2 className="h-3 w-3" /> Hotels
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhoneTab('weddings')}
                    className={cn('inline-flex flex-col items-center', phoneTab === 'weddings' ? 'text-[#B84514] font-bold' : 'text-muted')}
                  >
                    <CalendarHeart className="h-3 w-3" /> Weddings
                  </button>
                </div>
              </div>
            </motion.div>

            {/* Soft Elliptical Shadow Under Phone */}
            <div className="h-5 w-48 rounded-[100%] bg-[#142C3E]/12 blur-[3px] -mt-2" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. FULL-BLEED LAVENDER PLAYBOOK SECTION (EXACT REFERENCE)          */
/* ------------------------------------------------------------------ */
export function WeddingPlaybookSection() {
  return (
    <section className="relative bg-gradient-to-br from-[#F3EAFF] via-[#EFE7FC] to-[#ECE4FA] py-16 lg:py-24 overflow-hidden">
      {/* Subtle decorative geometric accents */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none hidden lg:block absolute left-[45%] top-6 h-12 w-12 rounded-2xl bg-purple-400/20"
      />
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none hidden lg:block absolute right-10 bottom-8 text-amber-400"
      >
        <Sparkles className="h-10 w-10 fill-amber-300/80 text-amber-400" />
      </motion.div>

      <div className="container-luxury relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* LEFT COPY + 2x2 WHITE CARDS + CTA + STATS */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-purple-700">
              Introducing
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-[46px] font-bold text-[#0F1B2D] leading-[1.08] tracking-tight">
              The Odisha Wedding &amp; Travel Playbook 2026
            </h2>
            <p className="text-sm sm:text-[15px] text-[#334155] max-w-xl leading-relaxed">
              Practical planning insights for families, couples &amp; corporate hosts booking resorts, banquet halls, and multi-day destination weddings across Puri, Bhubaneswar, Konark &amp; beyond.
            </p>
          </div>

          {/* 2x2 Clean White Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {[
              {
                title: 'Venue Selection Checklist',
                desc: 'Indoor backup capacity, lawn size & sound curfew tips.',
                dot: 'bg-emerald-100 text-emerald-700',
              },
              {
                title: 'Per-Plate & Budget Planning',
                desc: 'Compare veg, non-veg, Jain & Odia menus transparently.',
                dot: 'bg-amber-100 text-amber-700',
              },
              {
                title: 'Multi-Day Ceremony Timeline',
                desc: 'Smooth scheduling for Haldi, Mehendi, Sangeet & Reception.',
                dot: 'bg-teal-100 text-teal-700',
              },
              {
                title: 'Room Block Negotiation',
                desc: 'Check-in windows, bridal suites & GST corporate invoicing.',
                dot: 'bg-purple-100 text-purple-700',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-white/90 border border-white px-4 py-3.5 shadow-sm flex items-start gap-3"
              >
                <span className={cn('h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5', item.dot)}>
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
                <div>
                  <p className="text-xs font-bold text-[#0F1B2D]">{item.title}</p>
                  <p className="text-[11px] text-[#64748B] mt-0.5 leading-snug">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Primary Green CTA + Note */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/weddings"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0E5A3E] hover:bg-[#0B4631] px-6 py-3 text-xs font-bold text-white shadow-lg transition-colors"
            >
              <BookOpen className="h-4 w-4 text-amber-300" /> Explore Wedding Guide
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#334155] hover:text-[#0E5A3E]"
            >
              <ShieldCheck className="h-4 w-4 text-purple-600" /> Free Custom Proposal · Instant Access
            </Link>
          </div>

          {/* Bottom Real Coverage Metrics */}
          <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-5 border-t border-purple-200/70">
            {[
              { val: '290+', label: 'Listed Properties', color: 'text-[#0F1B2D]' },
              { val: '30/30', label: 'Odisha Districts', color: 'text-[#0F1B2D]' },
              { val: '36', label: 'States & UTs', color: 'text-emerald-700' },
              { val: '5,900+', label: 'Destination Guides', color: 'text-purple-700' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className={cn('font-serif text-2xl font-bold leading-none', stat.color)}>{stat.val}</p>
                <p className="text-[11px] text-[#64748B] mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT 3D GREEN HARDCOVER BOOK */}
        <div className="lg:col-span-5 flex justify-center relative py-6">
          <div className="relative">
            {/* Top-Left Floating Pill */}
            <motion.div
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-2.5 absolute -left-14 top-4 z-20 rounded-xl bg-white shadow-xl px-3.5 py-2.5 border border-purple-100"
            >
              <span className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <ArrowRight className="h-3.5 w-3.5 -rotate-45" />
              </span>
              <span className="text-left leading-tight">
                <span className="block text-[11px] font-bold text-[#0F1B2D]">Direct Quotes</span>
                <span className="block text-[9px] text-[#64748B]">Verified availability</span>
              </span>
            </motion.div>

            {/* Green Hardcover Book */}
            <motion.div
              whileHover={{ rotate: 0, scale: 1.03 }}
              transition={{ duration: 0.35 }}
              className="relative z-10 w-[255px] sm:w-[275px] h-[350px] sm:h-[378px] rounded-xl bg-gradient-to-br from-[#0F6344] via-[#0B4D35] to-[#073625] p-6 sm:p-7 text-white shadow-[0_32px_60px_-16px_rgba(11,77,53,0.55)] -rotate-2 flex flex-col justify-between overflow-hidden"
            >
              {/* Gold Ribbon Bookmark */}
              <div className="absolute left-6 top-0 h-14 w-3 bg-gradient-to-b from-[#F5C518] to-[#D4A017] rounded-b-sm shadow-sm" />
              {/* Spine Crease */}
              <div className="pointer-events-none absolute left-3 inset-y-0 w-[1px] bg-black/25" />

              <div className="flex items-center justify-between pt-4">
                <span className="rounded bg-[#F5C518] px-2 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-[#0B3B2A]">
                  Official Guide 2026
                </span>
                <span className="text-[10px] font-bold text-amber-200">travelsmitra</span>
              </div>

              <div className="space-y-3">
                <span className="h-10 w-10 rounded-xl bg-[#F5C518] text-[#0B3B2A] flex items-center justify-center shadow-md">
                  <BookOpen className="h-5 w-5" />
                </span>
                <p className="text-[9px] uppercase tracking-[0.2em] text-emerald-200 font-bold">
                  Hospitality Insights
                </p>
                <h3 className="font-serif text-[26px] font-bold leading-[1.12] text-white">
                  The Odisha <span className="text-[#F5C518]">Wedding &amp; Travel</span> Playbook
                </h3>
                <p className="text-[10px] text-emerald-100/80 leading-relaxed">
                  Comprehensive venue, catering &amp; room-block planning guide for Odisha &amp; India.
                </p>
              </div>

              <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[9px]">
                <span className="text-emerald-100/80 font-semibold">Hotel Travel Mitra Atelier</span>
                <span className="rounded bg-white/15 px-2 py-0.5 font-bold text-white">Odisha · India</span>
              </div>
            </motion.div>

            {/* Bottom-Right Floating Pill */}
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-2.5 absolute -right-10 bottom-6 z-20 rounded-xl bg-white shadow-xl px-3.5 py-2.5 border border-purple-100"
            >
              <span className="h-6 w-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center">
                <CalendarHeart className="h-3.5 w-3.5" />
              </span>
              <span className="text-left leading-tight">
                <span className="block text-[11px] font-bold text-[#0F1B2D]">Weddings &amp; MICE</span>
                <span className="block text-[9px] text-[#64748B]">Puri, BBSR, Konark</span>
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
