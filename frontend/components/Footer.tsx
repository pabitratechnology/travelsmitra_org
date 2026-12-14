'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Mail,
  MapPin,
  ShieldCheck,
  Clock,
  Sparkles,
} from 'lucide-react';
import { TravelMitraLogo } from '@/components/TravelMitraLogo';

const DEST_PILLS = [
  { label: 'Puri Resorts', href: '/hotels?destination=puri' },
  { label: 'Bhubaneswar Hotels', href: '/hotels?destination=bhubaneswar' },
  { label: 'Konark Retreats', href: '/hotels?destination=konark' },
  { label: 'Chilika Lakefront', href: '/hotels?destination=chilika' },
  { label: 'Goa Weddings', href: '/hotels?destination=goa' },
  { label: 'Udaipur Palaces', href: '/weddings' },
];

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  if (pathname?.startsWith('/dashboard')) return null;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-forest-dark text-ivory/90 relative overflow-hidden border-t border-gold/30">
      {/* Subtle geometric background graphic */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(#C86B3C 1px, transparent 1px), radial-gradient(#C86B3C 1px, #14202B 1px)',
          backgroundSize: '36px 36px',
          backgroundPosition: '0 0, 18px 18px',
        }}
      />

      {/* Top Newsletter / Concierge Dispatch Band */}
      <div className="relative border-b border-white/10">
        <div className="container-luxury py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold mb-2">
              <Sparkles className="h-3.5 w-3.5" /> The Hotel Travel Mitra Dispatch
            </p>
            <h3 className="font-serif text-2xl sm:text-3xl text-white font-medium">
              Curated stays, wedding venue previews &amp; seasonal retreats.
            </h3>
          </div>

          {subscribed ? (
            <div className="inline-flex items-center gap-2 rounded-md bg-gold/15 border border-gold/40 px-4 py-3 text-sm text-gold">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Thank you — you’re subscribed to curated hospitality notes.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex w-full max-w-md gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-md border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-ivory/75 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
              />
              <button type="submit" className="btn-gold px-5 shrink-0">
                Join <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Main Footer Columns — Booking-style 5-column directory branded for Hotel Travel Mitra */}
      <div className="relative container-luxury py-14 space-y-12">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
          {/* Support */}
          <div className="min-w-0">
            <h4 className="font-serif text-base font-semibold text-gold mb-4">Support</h4>
            <ul className="space-y-2.5 text-sm text-ivory/90">
              <li><Link href="/dashboard/bookings" className="hover:text-gold transition-colors">Manage your trips</Link></li>
              <li><Link href="/dashboard/enquiries" className="hover:text-gold transition-colors">Track your enquiries</Link></li>
              <li><Link href="/contact" className="hover:text-gold transition-colors">Contact Concierge Desk</Link></li>
              <li><Link href="/faq" className="hover:text-gold transition-colors">Frequently Asked Questions</Link></li>
              <li><Link href="/cancellation-policy" className="hover:text-gold transition-colors">Cancellation &amp; Refunds</Link></li>
            </ul>
          </div>

          {/* Discover */}
          <div className="min-w-0">
            <h4 className="font-serif text-base font-semibold text-gold mb-4">Discover</h4>
            <ul className="space-y-2.5 text-sm text-ivory/90">
              <li><Link href="/dashboard/rewards" className="hover:text-gold transition-colors">Mitra Rewards program</Link></li>
              <li><Link href="/hotels" className="hover:text-gold transition-colors">All Hotels &amp; Resorts</Link></li>
              <li><Link href="/hotels?category=BEACH_RESORT" className="hover:text-gold transition-colors">Beach Resorts</Link></li>
              <li><Link href="/hotels?category=BUSINESS_HOTEL" className="hover:text-gold transition-colors">Corporate &amp; Group Stays</Link></li>
              <li><Link href="/weddings" className="hover:text-gold transition-colors">Destination Weddings</Link></li>
              <li><Link href="/banquets" className="hover:text-gold transition-colors">Banquet Halls &amp; Events</Link></li>
              <li><Link href="/explore/odisha-travel-guide" className="hover:text-gold transition-colors">Odisha Travel Guides</Link></li>
            </ul>
          </div>

          {/* Terms and settings */}
          <div className="min-w-0">
            <h4 className="font-serif text-base font-semibold text-gold mb-4">Terms and settings</h4>
            <ul className="space-y-2.5 text-sm text-ivory/90">
              <li><Link href="/privacy" className="hover:text-gold transition-colors">Privacy Notice</Link></li>
              <li><Link href="/terms" className="hover:text-gold transition-colors">Terms of Service</Link></li>
              <li><Link href="/cancellation-policy" className="hover:text-gold transition-colors">Cancellation Policy</Link></li>
              <li><Link href="/sitemap-html" className="hover:text-gold transition-colors">HTML Sitemap (500+ Pages)</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-gold transition-colors">XML Sitemap</Link></li>
            </ul>
          </div>

          {/* Partners */}
          <div className="min-w-0">
            <h4 className="font-serif text-base font-semibold text-gold mb-4">Partners</h4>
            <ul className="space-y-2.5 text-sm text-ivory/90">
              <li><Link href="/login" className="hover:text-gold transition-colors">Partner &amp; Admin Login</Link></li>
              <li><Link href="/dashboard/partner" className="hover:text-gold transition-colors">Partner Dashboard</Link></li>
              <li><Link href="/partner-register" className="hover:text-gold transition-colors">List your property</Link></li>
              <li><Link href="/vendors" className="hover:text-gold transition-colors">Wedding Planners &amp; Vendors</Link></li>
              <li><Link href="/contact" className="hover:text-gold transition-colors">Partner help</Link></li>
            </ul>
          </div>

          {/* About */}
          <div className="min-w-0 col-span-2 sm:col-span-1">
            <h4 className="font-serif text-base font-semibold text-gold mb-4">About</h4>
            <ul className="space-y-2.5 text-sm text-ivory/90">
              <li><Link href="/about" className="hover:text-gold transition-colors">About Hotel Travel Mitra</Link></li>
              <li><Link href="/#how-it-works" className="hover:text-gold transition-colors">How We Work</Link></li>
              <li><Link href="/contact" className="hover:text-gold transition-colors">Corporate contact</Link></li>
              <li className="pt-2 flex items-start gap-2 text-xs text-ivory/80">
                <MapPin className="h-3.5 w-3.5 text-gold shrink-0 mt-0.5" />
                <span>Bhubaneswar &amp; Puri, Odisha, India</span>
              </li>
              <li className="flex items-center gap-2 text-xs text-ivory/80">
                <Mail className="h-3.5 w-3.5 text-gold shrink-0" />
                <a href="mailto:hoteltravelmitra@gmail.com" className="whitespace-nowrap hover:text-gold transition-colors">
                  hoteltravelmitra@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2 text-xs text-ivory/80">
                <span className="text-gold font-bold">Tel:</span>
                <span>
                  <a href="tel:+918926256472" className="hover:text-gold transition-colors">+91 89262 56472</a>
                  {' · '}
                  <a href="tel:+918339015475" className="hover:text-gold transition-colors">+91 83390 15475</a>
                </span>
              </li>
              <li className="flex items-center gap-2 text-xs text-ivory/80">
                <Clock className="h-3.5 w-3.5 text-gold shrink-0" />
                <span>9:00 AM – 8:30 PM IST</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Brand & Quick Destination Pills Row */}
        <div className="pt-8 border-t border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <Link href="/" className="inline-flex items-center focus:outline-none shrink-0">
              <TravelMitraLogo variant="dark" compact />
            </Link>
            <p className="text-xs text-ivory/80 max-w-md leading-relaxed">
              An artisan hospitality concierge rooted in Odisha and expanding across India — uniting curated hotels, coastal resorts, banquet halls, and destination wedding venues.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {DEST_PILLS.map((pill) => (
              <Link
                key={pill.label}
                href={pill.href}
                className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-ivory/90 hover:border-gold hover:text-gold transition-colors"
              >
                {pill.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Legal, Currency & Trust Strip */}
      <div className="relative border-t border-white/10 bg-black/25">
        <div className="container-luxury py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-ivory/90">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
            <span className="inline-flex items-center gap-1 rounded border border-white/20 bg-white/5 px-2 py-0.5 font-semibold text-white">
              INR · ₹
            </span>
            <p>&copy; {new Date().getFullYear()} Hotel Travel Mitra Hospitality. All rights reserved.</p>
          </div>
          <p className="inline-flex items-center gap-1.5 text-ivory/95 text-center md:text-right">
            <ShieldCheck className="h-3.5 w-3.5 text-gold shrink-0" />
            Bookings are confirmed only after verified property availability &amp; written confirmation.
          </p>
        </div>
      </div>
    </footer>
  );
}
