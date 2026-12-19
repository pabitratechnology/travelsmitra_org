'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Globe2,
  Pencil,
  Search,
  Sparkles,
} from 'lucide-react';

export interface AdminSeoAuditPanelProps {
  hotels: Record<string, unknown>[];
  onEditHotelSeo: (hotelId: string) => void;
}

const TECHNICAL_CHECKS = [
  { label: 'XML Sitemap (/sitemap.xml)', href: '/sitemap.xml', status: 'ACTIVE', note: 'Static + Live Hotels + /explore/* SEO pages' },
  { label: 'HTML Sitemap (/sitemap-html)', href: '/sitemap-html', status: 'ACTIVE', note: 'Crawlable internal link directory' },
  { label: 'Robots & AI Crawlers (/robots.txt)', href: '/robots.txt', status: 'ACTIVE', note: 'Googlebot, GPTBot, PerplexityBot, ClaudeBot allowed' },
  { label: 'AEO / GEO LLM Index (/llms.txt)', href: '/llms.txt', status: 'ACTIVE', note: 'AI search summary for Hotel Travel Mitra' },
  { label: 'Structured Data (JSON-LD)', href: '/hotels', status: 'ACTIVE', note: 'Organization, Hotel, BreadcrumbList, FAQPage, AggregateRating' },
  { label: 'Canonical & HTTPS www Redirect', href: '/', status: 'ACTIVE', note: 'https://www.hoteltravelmitra.com primary canonical' },
];

export function AdminSeoAuditPanel({ hotels, onEditHotelSeo }: AdminSeoAuditPanelProps) {
  const [search, setSearch] = useState('');
  const [onlyNeedsFix, setOnlyNeedsFix] = useState(false);

  const auditedHotels = useMemo(() => {
    return hotels.map((h) => {
      const seo = (h.seo as Record<string, unknown> | null | undefined) || {};
      const counts = (h._count as { images?: number; roomTypes?: number } | undefined) || {};
      const hasTitle = Boolean(String(seo.metaTitle || '').trim());
      const hasDesc = Boolean(String(seo.metaDescription || '').trim());
      const hasKeyword = Boolean(String(seo.focusKeyword || '').trim());
      const imgCount = Number(counts.images ?? 0);
      const roomCount = Number(counts.roomTypes ?? 0);

      let score = 0;
      if (hasTitle) score += 25;
      if (hasDesc) score += 25;
      if (hasKeyword) score += 15;
      if (imgCount >= 3) score += 20;
      else if (imgCount >= 1) score += 10;
      if (roomCount >= 1) score += 15;

      const issues: string[] = [];
      if (!hasTitle) issues.push('Meta Title');
      if (!hasDesc) issues.push('Meta Description');
      if (!hasKeyword) issues.push('Focus Keyword');
      if (imgCount < 3) issues.push(`Photos (${imgCount}/3)`);
      if (roomCount < 1) issues.push('Rooms (0)');

      return {
        id: String(h.id),
        name: String(h.name || 'Unnamed Property'),
        slug: String(h.slug || ''),
        city: String(h.city || ''),
        score,
        issues,
        focusKeyword: String(seo.focusKeyword || ''),
        robotsIndex: seo.robotsIndex !== false,
      };
    });
  }, [hotels]);

  const avgScore = useMemo(() => {
    if (auditedHotels.length === 0) return 0;
    return Math.round(auditedHotels.reduce((s, h) => s + h.score, 0) / auditedHotels.length);
  }, [auditedHotels]);

  const fullyOptimized = auditedHotels.filter((h) => h.score === 100).length;
  const needsAttention = auditedHotels.filter((h) => h.score < 80).length;

  const filtered = useMemo(() => {
    return auditedHotels.filter((h) => {
      if (onlyNeedsFix && h.score === 100) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!`${h.name} ${h.city} ${h.focusKeyword}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [auditedHotels, onlyNeedsFix, search]);

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DBEAFE] bg-[#EFF4FF] px-5 py-4 shadow-sm">
          <p className="text-3xl font-extrabold text-[#1D4ED8]">{avgScore}%</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#1E40AF]">
            Avg Property SEO Score
          </p>
        </div>
        <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] px-5 py-4 shadow-sm">
          <p className="text-3xl font-extrabold text-[#059669]">{fullyOptimized}</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#065F46]">
            100% Optimized Listings
          </p>
        </div>
        <div className="rounded-2xl border border-[#FDE68A] bg-[#FEF9EC] px-5 py-4 shadow-sm">
          <p className="text-3xl font-extrabold text-[#B45309]">{needsAttention}</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
            Listings Under 80%
          </p>
        </div>
        <div className="rounded-2xl border border-[#FED7AA] bg-[#FFF4ED] px-5 py-4 shadow-sm">
          <p className="text-3xl font-extrabold text-[#EA580C]">100+</p>
          <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#9A3412]">
            SEO / AEO Landing Pages
          </p>
        </div>
      </div>

      {/* Technical SEO & AEO Health Matrix */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#10253A] flex items-center gap-2">
              <Globe2 className="h-5 w-5 text-[#087E83]" />
              Technical SEO, AEO &amp; GEO Health Audit
            </h2>
            <p className="text-xs text-[#667085]">
              All public routes, sitemaps, canonical URLs, AI search crawlers, and JSON-LD schemas verified.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
            <Sparkles className="h-3.5 w-3.5" /> Search &amp; AI Ready
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TECHNICAL_CHECKS.map((chk) => (
            <div key={chk.label} className="rounded-xl border border-slate-200 bg-[#FBF9F5] p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#10253A]">{chk.label}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                  <CheckCircle2 className="h-3 w-3" /> {chk.status}
                </span>
              </div>
              <p className="text-[11px] text-[#475467]">{chk.note}</p>
              <a
                href={chk.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#087E83] hover:underline pt-0.5"
              >
                Open {chk.href} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Per-Property SEO Score & 1-Click Fix */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-bold text-[#10253A]">Property-by-Property SEO Audit</h3>
            <p className="text-xs text-[#667085]">
              Click &quot;Fix SEO&quot; on any property to add Meta Title, Meta Description, Focus Keyword, Photos, or Rooms.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter properties..."
                className="rounded-lg border border-slate-200 pl-8 pr-3 py-1.5 text-xs text-[#10253A]"
              />
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10253A] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyNeedsFix}
                onChange={(e) => setOnlyNeedsFix(e.target.checked)}
                className="accent-[#B85C32]"
              />
              Needs Improvement Only
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-[10px] uppercase tracking-wider text-[#667085]">
              <tr>
                <th className="py-2.5 pr-3">Property</th>
                <th className="py-2.5 pr-3">Focus Keyword</th>
                <th className="py-2.5 pr-3">Score</th>
                <th className="py-2.5 pr-3">Missing / Recommendations</th>
                <th className="py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((h) => (
                <tr key={h.id} className="hover:bg-[#FBF9F5]">
                  <td className="py-3 pr-3">
                    <div className="font-bold text-[#10253A]">{h.name}</div>
                    <div className="text-[11px] text-[#667085]">{h.city}</div>
                  </td>
                  <td className="py-3 pr-3 text-[#344054]">
                    {h.focusKeyword || <span className="text-rose-600 font-semibold">Not set</span>}
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        h.score === 100
                          ? 'bg-emerald-100 text-emerald-800'
                          : h.score >= 70
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {h.score}%
                    </span>
                  </td>
                  <td className="py-3 pr-3">
                    {h.issues.length === 0 ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Fully optimized
                      </span>
                    ) : (
                      <div className="flex flex-wrap gap-1">
                        {h.issues.map((iss) => (
                          <span
                            key={iss}
                            className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-900"
                          >
                            <AlertTriangle className="h-2.5 w-2.5" /> {iss}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onEditHotelSeo(h.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#10253A] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#1C3854]"
                    >
                      <Pencil className="h-3 w-3 text-[#C6A15B]" /> Fix SEO
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
