'use client';

import { useMemo } from 'react';
import {
  Award,
  BarChart3,
  Building2,
  CheckCircle2,
  Download,
  Hotel,
  Inbox,
  Sparkles,
  Star,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { cn, formatInr } from '@/lib/utils';

const PALETTE = [
  '#1E2D3B', // royal slate
  '#C05E2F', // terracotta saffron
  '#2E7D6B', // deep emerald teal
  '#D69E2E', // warm gold
  '#5A6B7C', // steel blue
  '#A0522D', // sienna
  '#3B82F6', // slate sky
  '#6B7280', // neutral
];

interface AnalyticsData {
  totalEnquiries?: number;
  grossBookingValue?: number;
  totalCommission?: number;
  enquiriesByType?: Record<string, number>;
  enquiriesByStatus?: Record<string, number>;
  hotelsByCity?: Record<string, number>;
  hotelsByCategory?: Record<string, number>;
}

function DonutChart({
  title,
  subtitle,
  data,
}: {
  title: string;
  subtitle?: string;
  data?: Record<string, number>;
}) {
  const entries = useMemo(
    () =>
      Object.entries(data || {})
        .filter(([, v]) => v > 0)
        .sort((a, b) => b[1] - a[1]),
    [data],
  );
  const total = entries.reduce((sum, [, v]) => sum + v, 0);

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  return (
    <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm flex flex-col">
      <div className="mb-4">
        <h3 className="font-serif text-xl font-bold text-forest">{title}</h3>
        {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
      </div>

      {total === 0 ? (
        <div className="flex-1 flex items-center justify-center py-10 text-xs text-muted">
          No data recorded yet.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center gap-6 my-auto">
          <div className="relative h-40 w-40 shrink-0">
            <svg viewBox="0 0 144 144" className="h-full w-full -rotate-90">
              <circle cx="72" cy="72" r={radius} fill="none" stroke="#F1EDE4" strokeWidth="20" />
              {entries.map(([key, val], idx) => {
                const frac = val / total;
                const dash = frac * circumference;
                const offset = -cumulative * circumference;
                cumulative += frac;
                return (
                  <circle
                    key={key}
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke={PALETTE[idx % PALETTE.length]}
                    strokeWidth="20"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeDashoffset={offset}
                    className="transition-all duration-500"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="font-serif text-2xl font-bold text-forest leading-none">{total}</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted mt-1">
                Total
              </span>
            </div>
          </div>

          <ul className="flex-1 w-full space-y-2 text-xs">
            {entries.slice(0, 7).map(([key, val], idx) => {
              const pct = Math.round((val / total) * 100);
              return (
                <li key={key} className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
                    />
                    <span className="text-charcoal font-medium truncate">
                      {key.replace(/_/g, ' ')}
                    </span>
                  </span>
                  <span className="shrink-0 font-bold text-forest">
                    {val}{' '}
                    <span className="text-muted font-medium">({pct}%)</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export function AdminAnalyticsPanel({
  analytics,
  hotels,
  stats,
  onNavigateTab,
}: {
  analytics?: AnalyticsData;
  hotels: Array<Record<string, unknown>>;
  stats: Record<string, unknown>;
  onNavigateTab?: (tab: 'hotels' | 'crm' | 'bookings') => void;
}) {
  const totalEnq = Number(analytics?.totalEnquiries ?? 0);
  const gbv = Number(analytics?.grossBookingValue ?? 0);
  const comm = Number(analytics?.totalCommission ?? 0);
  const commRate = gbv > 0 ? ((comm / gbv) * 100).toFixed(1) : '0.0';

  const statusMap = analytics?.enquiriesByStatus || {};
  const confirmedEnq = Number(statusMap.BOOKING_CONFIRMED ?? 0);
  const conversionRate = totalEnq > 0 ? ((confirmedEnq / totalEnq) * 100).toFixed(1) : '0.0';

  const totalHotels = hotels.length || Number(stats.totalHotels ?? 0);
  const approvedHotels = hotels.filter((h) => String(h.approvalStatus) === 'APPROVED').length;
  const approvedPct = totalHotels > 0 ? Math.round((approvedHotels / totalHotels) * 100) : 0;
  const featuredHotels = hotels.filter((h) => Boolean(h.isFeatured)).length;
  const weddingHotels = hotels.filter((h) => Boolean(h.hasWeddingFacilities)).length;
  const banquetHotels = hotels.filter((h) => Boolean(h.hasBanquetFacilities)).length;
  const withRoomsHotels = hotels.filter((h) => {
    const cnt = h._count as { roomTypes?: number } | undefined;
    return (cnt?.roomTypes ?? 0) > 0;
  }).length;
  const withPriceHotels = hotels.filter((h) => Number(h.startingPrice || 0) > 0).length;

  const starCounts = useMemo(() => {
    const map: Record<string, number> = { '5 Star': 0, '4 Star': 0, '3 Star': 0, '2 Star': 0, '1 Star': 0 };
    for (const h of hotels) {
      const s = Number(h.starRating || 0);
      if (s >= 1 && s <= 5) map[`${s} Star`] += 1;
    }
    return map;
  }, [hotels]);

  const approvalCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const h of hotels) {
      const st = String(h.approvalStatus || 'UNKNOWN');
      map[st] = (map[st] || 0) + 1;
    }
    return map;
  }, [hotels]);

  const topCities = useMemo(
    () =>
      Object.entries(analytics?.hotelsByCity || {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8),
    [analytics?.hotelsByCity],
  );
  const maxCity = Math.max(1, ...topCities.map(([, v]) => v));

  const funnelStages = [
    'NEW',
    'CONTACTED',
    'FOLLOW_UP_REQUIRED',
    'AVAILABILITY_CHECKING',
    'QUOTATION_SENT',
    'NEGOTIATION',
    'BOOKING_CONFIRMED',
    'LOST',
  ];
  const maxFunnel = Math.max(1, ...funnelStages.map((s) => Number(statusMap[s] ?? 0)));

  const handleExportCsv = () => {
    const rows: string[][] = [
      ['Metric', 'Value'],
      ['Total Enquiries', String(totalEnq)],
      ['Confirmed Enquiries', String(confirmedEnq)],
      ['Conversion Rate (%)', conversionRate],
      ['Gross Booking Value (INR)', String(gbv)],
      ['Commission Revenue (INR)', String(comm)],
      ['Total Hotels', String(totalHotels)],
      ['Approved Hotels', String(approvedHotels)],
      ['Featured Hotels', String(featuredHotels)],
      ['Wedding Ready Hotels', String(weddingHotels)],
      ['Banquet Ready Hotels', String(banquetHotels)],
      ['Hotels with Rooms', String(withRoomsHotels)],
      [],
      ['City', 'Hotel Count'],
      ...topCities.map(([c, v]) => [c, String(v)]),
    ];
    const csv = rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `travel-mitra-analytics-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-forest-dark text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-gold/30 shadow-sm">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300 flex items-center gap-1.5">
            <BarChart3 className="h-3.5 w-3.5" /> Executive Intelligence
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold mt-1">
            Platform Performance &amp; Catalog Analytics
          </h2>
          <p className="text-xs sm:text-sm text-ivory/85 mt-1">
            Real-time snapshot computed directly from your live database — zero mock projections.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-gold-dark transition-colors shrink-0 self-start sm:self-auto"
        >
          <Download className="h-4 w-4" /> Export CSV Report
        </button>
      </div>

      {/* 6 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {[
          {
            label: 'Total Enquiries',
            value: String(totalEnq),
            sub: `${confirmedEnq} confirmed`,
            icon: Inbox,
            accent: 'text-forest',
            bg: 'bg-forest/5',
            onClick: () => onNavigateTab?.('crm'),
          },
          {
            label: 'Conversion Rate',
            value: `${conversionRate}%`,
            sub: 'Enquiry → confirmed',
            icon: TrendingUp,
            accent: 'text-emerald-700',
            bg: 'bg-emerald-50',
          },
          {
            label: 'Gross Booking Value',
            value: formatInr(gbv),
            sub: 'Verified bookings',
            icon: Wallet,
            accent: 'text-forest',
            bg: 'bg-forest/5',
            onClick: () => onNavigateTab?.('bookings'),
          },
          {
            label: 'Commission Earned',
            value: formatInr(comm),
            sub: `${commRate}% avg take rate`,
            icon: Award,
            accent: 'text-emerald-800',
            bg: 'bg-emerald-50',
          },
          {
            label: 'Total Properties',
            value: String(totalHotels),
            sub: `${approvedPct}% approved live`,
            icon: Hotel,
            accent: 'text-forest',
            bg: 'bg-amber-50',
            onClick: () => onNavigateTab?.('hotels'),
          },
          {
            label: 'Wedding Ready',
            value: String(weddingHotels),
            sub: `${featuredHotels} featured stays`,
            icon: Sparkles,
            accent: 'text-gold-dark',
            bg: 'bg-orange-50',
          },
        ].map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              disabled={!kpi.onClick}
              className={cn(
                'text-left bg-white border border-ivory-deep rounded-xl p-4 sm:p-5 shadow-sm transition-all',
                kpi.onClick && 'hover:border-gold hover:shadow-card cursor-pointer',
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted leading-tight">
                  {kpi.label}
                </span>
                <span className={cn('h-7 w-7 rounded-lg flex items-center justify-center shrink-0', kpi.bg)}>
                  <Icon className={cn('h-3.5 w-3.5', kpi.accent)} />
                </span>
              </div>
              <p className={cn('font-serif text-xl sm:text-2xl font-bold truncate', kpi.accent)}>
                {kpi.value}
              </p>
              <p className="text-[11px] text-muted mt-1 truncate">{kpi.sub}</p>
            </button>
          );
        })}
      </div>

      {/* Donut Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DonutChart
          title="Enquiries by Type"
          subtitle="Share of incoming demand across hotels, weddings & banquets"
          data={analytics?.enquiriesByType}
        />
        <DonutChart
          title="Hotels by Category"
          subtitle="Portfolio mix across budget, luxury, beach & heritage tiers"
          data={analytics?.hotelsByCategory}
        />
      </div>

      {/* Lead Funnel & Top Cities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enquiry Lead Funnel */}
        <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-forest">Enquiry CRM Funnel</h3>
            <p className="text-xs text-muted mt-0.5">Live stage distribution across all leads</p>
          </div>
          <div className="space-y-3">
            {funnelStages.map((stage, idx) => {
              const val = Number(statusMap[stage] ?? 0);
              const pct = Math.round((val / maxFunnel) * 100);
              const share = totalEnq > 0 ? Math.round((val / totalEnq) * 100) : 0;
              const barColor =
                stage === 'BOOKING_CONFIRMED'
                  ? 'bg-emerald-600'
                  : stage === 'LOST'
                    ? 'bg-red-400'
                    : idx < 2
                      ? 'bg-forest'
                      : 'bg-gold';
              return (
                <div key={stage} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-charcoal">{stage.replace(/_/g, ' ')}</span>
                    <span className="text-forest">
                      {val} <span className="text-muted font-normal">({share}%)</span>
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-ivory overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all duration-500', barColor)}
                      style={{ width: `${val > 0 ? Math.max(6, pct) : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Cities Supply Ranking */}
        <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-forest">Top Cities by Property Supply</h3>
            <p className="text-xs text-muted mt-0.5">Ranked distribution of partnered hotels &amp; resorts</p>
          </div>
          {topCities.length === 0 ? (
            <p className="text-xs text-muted py-6">No properties listed yet.</p>
          ) : (
            <div className="space-y-3">
              {topCities.map(([city, val], idx) => {
                const widthPct = Math.round((val / maxCity) * 100);
                const share = totalHotels > 0 ? Math.round((val / totalHotels) * 100) : 0;
                return (
                  <div key={city} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="inline-flex items-center gap-2 text-charcoal">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-ivory text-[10px] font-bold text-gold-dark">
                          {idx + 1}
                        </span>
                        {city}
                      </span>
                      <span className="text-forest">
                        {val} <span className="text-muted font-normal">({share}%)</span>
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-ivory overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-forest to-gold transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Catalog Health, Star Distribution & Approval Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Data Completeness / Readiness Meters */}
        <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-forest flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-700" /> Catalog Readiness
            </h3>
            <p className="text-xs text-muted mt-0.5">Actionable listing quality indicators</p>
          </div>
          {[
            { label: 'Approved & Live', count: approvedHotels, total: totalHotels, cls: 'bg-emerald-600' },
            { label: 'With Starting Tariff', count: withPriceHotels, total: totalHotels, cls: 'bg-gold' },
            { label: 'With Room Categories', count: withRoomsHotels, total: totalHotels, cls: 'bg-forest' },
            { label: 'Wedding Ready', count: weddingHotels, total: totalHotels, cls: 'bg-amber-500' },
            { label: 'Banquet Facilities', count: banquetHotels, total: totalHotels, cls: 'bg-slate-600' },
          ].map((m) => {
            const pct = m.total > 0 ? Math.round((m.count / m.total) * 100) : 0;
            return (
              <div key={m.label} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-charcoal">{m.label}</span>
                  <span className="text-forest">
                    {m.count}/{m.total} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-ivory overflow-hidden">
                  <div className={cn('h-full rounded-full', m.cls)} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Star Class Breakdown */}
        <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-forest flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500" /> Star Class Breakdown
            </h3>
            <p className="text-xs text-muted mt-0.5">Distribution of listed hotel star ratings</p>
          </div>
          <div className="space-y-3">
            {Object.entries(starCounts).map(([label, val]) => {
              const pct = totalHotels > 0 ? Math.round((val / totalHotels) * 100) : 0;
              return (
                <div key={label} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-bold text-forest shrink-0">{label}</span>
                  <div className="flex-1 h-2.5 rounded-full bg-ivory overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-16 text-right font-semibold text-charcoal shrink-0">
                    {val} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Approval Status Mix */}
        <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-4">
          <div>
            <h3 className="font-serif text-xl font-bold text-forest flex items-center gap-2">
              <Building2 className="h-5 w-5 text-gold-dark" /> Approval Status Mix
            </h3>
            <p className="text-xs text-muted mt-0.5">Moderation overview across all properties</p>
          </div>
          <div className="space-y-2.5">
            {Object.entries(approvalCounts).map(([status, val]) => {
              const pct = totalHotels > 0 ? Math.round((val / totalHotels) * 100) : 0;
              const pillCls =
                status === 'APPROVED'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : status === 'SUSPENDED' || status === 'REJECTED'
                    ? 'bg-red-50 border-red-200 text-red-700'
                    : 'bg-amber-50 border-amber-200 text-amber-800';
              return (
                <div
                  key={status}
                  className={cn(
                    'flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-bold',
                    pillCls,
                  )}
                >
                  <span>{status.replace(/_/g, ' ')}</span>
                  <span>
                    {val} <span className="opacity-75 font-medium">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
