'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  Building2,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react';
import { authService } from '@/services/auth.service';
import { enquiryService } from '@/services/catalog.service';
import { DashboardShell } from '@/components/DashboardShell';

export default function AccountHubPage() {
  const { data: meRes } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => authService.getMe(),
  });
  const { data: enquiriesRes } = useQuery({
    queryKey: ['my-enquiries'],
    queryFn: () => enquiryService.getMyEnquiries(),
    enabled: Boolean(meRes?.user),
  });
  const { data: bookingsRes } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => enquiryService.getMyBookings(),
    enabled: Boolean(meRes?.user),
  });

  const user = meRes?.user;
  const enquiries = enquiriesRes?.data || [];
  const bookings = bookingsRes?.data || [];
  const firstName = (user?.fullName || 'Guest').split(' ')[0];
  const remaining = Math.max(0, 5 - bookings.length);
  const pct = Math.min(100, (bookings.length / 5) * 100);

  return (
    <DashboardShell
      title="Account Hub"
      subtitle="Manage rewards, transactions, enquiries, bookings, and account security."
    >
      {/* Greeting + Rewards Banner */}
      <div className="rounded-2xl bg-forest-dark text-white p-6 sm:p-8 border border-gold/30 shadow-luxury flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-gold px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white">
            <Award className="h-3.5 w-3.5" /> Mitra Rewards · Level 1
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
            Hi, {firstName}
          </h2>
          <p className="text-sm text-ivory/95 max-w-xl">
            You have <strong>3 active Level 1 member benefits</strong> — direct property rate checks, priority enquiry desk handling, and wedding/group room-block support.
          </p>
        </div>

        <div className="rounded-xl bg-white/10 border border-white/15 p-5 min-w-[260px]">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-amber-300">Progress to Level 2</span>
            <span>{bookings.length} / 5 bookings</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div className="h-full rounded-full bg-gold" style={{ width: `${Math.max(8, pct)}%` }} />
          </div>
          <p className="text-[11px] text-ivory/90 mt-2">
            {remaining > 0
              ? `You’re ${remaining} booking${remaining === 1 ? '' : 's'} away from Level 2.`
              : 'Level 2 unlocked!'}
          </p>
          <Link
            href="/dashboard/rewards"
            className="mt-3 text-xs font-bold text-amber-300 hover:underline inline-flex items-center gap-1"
          >
            Check your progress <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Credits & Wallet Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          href="/dashboard/rewards"
          className="md:col-span-2 rounded-xl bg-white border border-ivory-deep hover:border-gold p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-ivory border border-ivory-deep flex items-center justify-center text-gold-dark shrink-0">
              <Wallet className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted">
                Credits &amp; Vouchers Summary
              </p>
              <h3 className="font-serif text-xl font-bold text-forest mt-0.5">
                No Credits or vouchers yet
              </h3>
              <p className="text-xs text-muted mt-0.5">Go to Rewards &amp; Wallet overview</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="font-serif text-3xl font-bold text-forest">₹0</span>
            <p className="text-[11px] text-muted">Wallet Balance</p>
          </div>
        </Link>

        <Link
          href="/dashboard/enquiries"
          className="rounded-xl bg-white border border-ivory-deep hover:border-gold p-6 shadow-sm flex flex-col justify-between transition-colors"
        >
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-muted">
              Active Activity
            </span>
            <p className="font-serif text-2xl font-bold text-forest mt-1">
              {enquiries.length} Enquiries · {bookings.length} Bookings
            </p>
          </div>
          <span className="mt-4 text-xs font-bold text-gold-dark inline-flex items-center gap-1">
            View My Enquiries <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>

      {/* Dedicated Page Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <div className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-forest flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-gold-dark" /> Payment &amp; Rewards
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/dashboard/rewards" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Rewards &amp; Wallet</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
            <li>
              <Link href="/dashboard/transactions" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Booking Transactions</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-forest flex items-center gap-2">
            <User className="h-4 w-4 text-gold-dark" /> Manage Account
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/dashboard/profile" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Personal Details</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
            <li>
              <Link href="/dashboard/security" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Security &amp; Password</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-forest flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-gold-dark" /> Travel Activity
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/dashboard/enquiries" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>My Enquiries</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
            <li>
              <Link href="/dashboard/bookings" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Trips &amp; Bookings</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-forest flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-gold-dark" /> Help &amp; Support
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/contact" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Contact Concierge Desk</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
            <li>
              <Link href="/faq" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Frequently Asked Questions</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
            <li>
              <Link href="/cancellation-policy" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Cancellation &amp; Refund Policy</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-forest flex items-center gap-2">
            <FileText className="h-4 w-4 text-gold-dark" /> Legal &amp; Privacy
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/privacy" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Privacy Notice</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
            <li>
              <Link href="/terms" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Terms of Service</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
          </ul>
        </div>

        <div className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-forest flex items-center gap-2">
            <Building2 className="h-4 w-4 text-gold-dark" /> Manage Your Property
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/partner-register" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>List Your Property</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
            <li>
              <Link href="/hotels" className="flex items-center justify-between py-1 text-charcoal hover:text-gold-dark">
                <span>Explore Partner Hotels</span>
                <ChevronRight className="h-4 w-4 text-muted" />
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <p className="text-center text-xs text-muted pt-4 border-t border-ivory-deep">
        &copy; {new Date().getFullYear()} Hotel Travel Mitra Hospitality. All rights reserved.
      </p>
    </DashboardShell>
  );
}
