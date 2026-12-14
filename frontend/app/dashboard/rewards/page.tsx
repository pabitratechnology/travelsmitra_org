'use client';

import { useQuery } from '@tanstack/react-query';
import { Award, CheckCircle2, Lock, Star, Wallet } from 'lucide-react';
import { enquiryService } from '@/services/catalog.service';
import { DashboardShell } from '@/components/DashboardShell';
import { cn } from '@/lib/utils';

export default function RewardsPage() {
  const { data: bookingsRes } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => enquiryService.getMyBookings(),
  });
  const bookingsCount = (bookingsRes?.data || []).length;
  const remaining = Math.max(0, 5 - bookingsCount);
  const pct = Math.min(100, (bookingsCount / 5) * 100);

  const tiers = [
    {
      level: 'Level 1',
      unlocked: true,
      req: 'Active Verified Member',
      perks: [
        'Priority enquiry-led availability checks',
        'Direct negotiated property tariff quotes',
        'Access to wedding & group room-block desk',
      ],
    },
    {
      level: 'Level 2',
      unlocked: bookingsCount >= 5,
      req: 'Unlock after 5 completed bookings',
      perks: [
        'Preferred partner stay offers',
        'Early check-in & late check-out requests',
        'Complimentary room-upgrade requests (subject to availability)',
      ],
    },
    {
      level: 'Level 3',
      unlocked: bookingsCount >= 12,
      req: 'Unlock after 12 completed bookings',
      perks: [
        'Dedicated senior concierge advisor',
        'Custom wedding room-block negotiation terms',
        'Priority phone & WhatsApp assistance',
      ],
    },
  ];

  return (
    <DashboardShell
      title="Rewards & Wallet"
      subtitle="Track your Mitra Rewards level, perks, credits, and booking vouchers."
    >
      {/* Progress Banner */}
      <div className="rounded-2xl bg-forest-dark text-white p-6 sm:p-8 border border-gold/30 shadow-luxury flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-white">
            <Award className="h-3.5 w-3.5" /> Level 1 Active
          </span>
          <h2 className="font-serif text-3xl font-bold text-white">Hotel Travel Mitra Rewards</h2>
          <p className="text-sm text-ivory/90 max-w-xl">
            Earn tier upgrades automatically as you complete verified stays and destination wedding bookings with Hotel Travel Mitra.
          </p>
        </div>
        <div className="rounded-xl bg-white/10 border border-white/15 p-5 min-w-[260px]">
          <div className="flex justify-between text-xs font-semibold mb-2">
            <span className="text-amber-300">Progress to Level 2</span>
            <span>{bookingsCount} / 5 bookings</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div className="h-full rounded-full bg-gold" style={{ width: `${Math.max(8, pct)}%` }} />
          </div>
          <p className="text-[11px] text-ivory/90 mt-2">
            {remaining > 0 ? `${remaining} booking${remaining === 1 ? '' : 's'} away from Level 2.` : 'Level 2 unlocked!'}
          </p>
        </div>
      </div>

      {/* Wallet Card */}
      <div className="rounded-xl bg-white border border-ivory-deep p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-ivory border border-ivory-deep flex items-center justify-center text-gold-dark shrink-0">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">Credits &amp; Vouchers</p>
            <h3 className="font-serif text-xl font-bold text-forest">No credits or vouchers yet</h3>
            <p className="text-xs text-muted mt-0.5">
              Promotional stay credits and wedding referral vouchers will appear in your wallet.
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="font-serif text-3xl font-bold text-forest">₹0</p>
          <p className="text-[11px] text-muted">Available Balance</p>
        </div>
      </div>

      {/* Tier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {tiers.map((tier) => (
          <div
            key={tier.level}
            className={cn(
              'rounded-xl border p-6 shadow-sm',
              tier.unlocked
                ? 'bg-forest-dark text-white border-gold/50'
                : 'bg-white text-charcoal border-ivory-deep',
            )}
          >
            <div className="flex items-center justify-between mb-3">
              <span
                className={cn(
                  'rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest',
                  tier.unlocked ? 'bg-gold text-white' : 'bg-ivory text-forest',
                )}
              >
                {tier.level}
              </span>
              {tier.unlocked ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-300" />
              ) : (
                <Lock className="h-4 w-4 text-muted" />
              )}
            </div>
            <p className={cn('text-xs mb-4', tier.unlocked ? 'text-amber-300' : 'text-muted')}>
              {tier.req}
            </p>
            <ul className="space-y-2.5 text-sm">
              {tier.perks.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <Star
                    className={cn(
                      'h-4 w-4 shrink-0 mt-0.5',
                      tier.unlocked ? 'text-amber-300 fill-amber-300' : 'text-gold-dark',
                    )}
                  />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
