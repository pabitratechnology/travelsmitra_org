'use client';

import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  CheckCircle2,
  Headphones,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Send,
} from 'lucide-react';
import { dashboardService } from '@/services/catalog.service';
import { cn } from '@/lib/utils';

const STATUS_OPTIONS = ['NEW', 'CONTACTED', 'FOLLOW_UP_REQUIRED', 'BOOKING_CONFIRMED', 'LOST'];

function parseTicketMeta(raw: string | null | undefined) {
  const text = String(raw || '');
  const extract = (key: string) => {
    const m = text.match(new RegExp(`\\[${key}:\\s*([^\\]]+)\\]`));
    return m ? m[1].trim() : null;
  };
  const priority = extract('PRIORITY') || 'NORMAL';
  const category = extract('CATEGORY') || 'General';
  const subject = extract('SUBJECT') || 'Support Request';
  const business = extract('BUSINESS');
  const property = extract('PROPERTY');
  const body = text
    .split('\n')
    .filter((l) => !/^\[(PRIORITY|CATEGORY|SUBJECT|BUSINESS|PROPERTY):/.test(l.trim()))
    .join('\n')
    .trim();
  return { priority, category, subject, business, property, body };
}

export function AdminSupportDesk({
  desk,
  tickets,
}: {
  desk: 'USER' | 'PARTNER';
  tickets: Array<Record<string, unknown>>;
}) {
  const isPartner = desk === 'PARTNER';
  const qc = useQueryClient();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyStatus, setReplyStatus] = useState('CONTACTED');
  const [feedback, setFeedback] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter && String(t.leadStatus) !== statusFilter) return false;
      if (q) {
        const hay = `${String(t.referenceCode || '')} ${String(t.contactName || '')} ${String(t.contactEmail || '')} ${String(t.destinationText || '')} ${String(t.specialRequirements || '')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, search, statusFilter]);

  const selected = visible.find((t) => String(t.id) === selectedId) || visible[0] || null;
  const selectedMeta = selected ? parseTicketMeta(selected.specialRequirements as string) : null;

  const statusMut = useMutation({
    mutationFn: ({ id, leadStatus }: { id: string; leadStatus: string }) =>
      dashboardService.updateEnquiryCrm(id, { leadStatus }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
      setFeedback('Ticket status updated.');
    },
  });

  const replyMut = useMutation({
    mutationFn: () =>
      dashboardService.replyToSupportTicket(String(selected!.id), {
        message: replyText.trim(),
        leadStatus: replyStatus,
      }),
    onSuccess: (res) => {
      setReplyText('');
      setFeedback(res?.message || 'Reply emailed to requester.');
      qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
    },
  });

  const newCount = tickets.filter((t) => String(t.leadStatus) === 'NEW').length;

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className={cn(
        'rounded-2xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm',
        isPartner ? 'bg-[#087E83]' : 'bg-[#142C3E]',
      )}>
        <div className="flex items-start gap-3.5">
          <div className="h-12 w-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            {isPartner ? <Building2 className="h-6 w-6 text-amber-200" /> : <Headphones className="h-6 w-6 text-amber-300" />}
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-white">
              {isPartner ? 'Partner & Business Owner Support Desk' : 'User & Guest Support Desk'}
            </h2>
            <p className="text-xs text-white/85 mt-0.5">
              {isPartner
                ? 'Priority tickets submitted by hotel partners & business owners — replies are emailed directly to the partner.'
                : 'Customer support requests submitted by travelers & guests — replies are emailed directly to the requester.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-xl bg-white/15 px-4 py-2 text-center">
            <span className="block font-serif text-xl font-bold text-white">{tickets.length}</span>
            <span className="text-[10px] uppercase tracking-wider text-white/80">Total</span>
          </div>
          <div className="rounded-xl bg-amber-400/25 border border-amber-300/40 px-4 py-2 text-center">
            <span className="block font-serif text-xl font-bold text-amber-200">{newCount}</span>
            <span className="text-[10px] uppercase tracking-wider text-amber-100">New</span>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
          </span>
          <button type="button" onClick={() => setFeedback(null)} className="font-bold opacity-70 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="bg-white border border-ivory-deep rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 shadow-sm">
        <div className="relative sm:col-span-2">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${isPartner ? 'partner' : 'user'} tickets by ref, name, email or subject...`}
            className="input-luxury h-9 pl-9 text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-luxury h-9 text-xs"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="bg-white border border-ivory-deep rounded-xl p-12 text-center text-sm text-muted shadow-sm">
          No {isPartner ? 'partner' : 'user'} support tickets yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          {/* Ticket List */}
          <div className="xl:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
            {visible.map((t) => {
              const meta = parseTicketMeta(t.specialRequirements as string);
              const active = selected && String(selected.id) === String(t.id);
              return (
                <button
                  key={String(t.id)}
                  type="button"
                  onClick={() => {
                    setSelectedId(String(t.id));
                    setReplyStatus(String(t.leadStatus) === 'NEW' ? 'CONTACTED' : String(t.leadStatus));
                    setFeedback(null);
                  }}
                  className={cn(
                    'w-full text-left rounded-xl border p-4 transition-all shadow-sm space-y-1.5',
                    active
                      ? isPartner
                        ? 'bg-[#F0FAF9] border-[#087E83] ring-1 ring-[#087E83]/30'
                        : 'bg-[#FAF8F4] border-[#142C3E] ring-1 ring-[#142C3E]/20'
                      : 'bg-white border-ivory-deep hover:border-gold',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#142C3E]">
                      {String(t.referenceCode)}
                    </span>
                    <div className="flex items-center gap-1">
                      <span
                        className={cn(
                          'rounded px-1.5 py-0.5 text-[9px] font-bold uppercase',
                          meta.priority === 'URGENT' || meta.priority === 'HIGH'
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : 'bg-slate-100 text-slate-700 border border-slate-200',
                        )}
                      >
                        {meta.priority}
                      </span>
                      <span className="badge-gold text-[9px]">{String(t.leadStatus).replace(/_/g, ' ')}</span>
                    </div>
                  </div>
                  <p className="font-bold text-sm text-forest line-clamp-1">{meta.subject}</p>
                  <p className="text-[11px] text-muted truncate">
                    {String(t.contactName)}
                    {meta.business ? ` · ${meta.business}` : ''}
                    {' · '}{meta.category}
                  </p>
                  <p className="text-[10px] text-muted">
                    {new Date(String(t.createdAt)).toLocaleString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Ticket Detail & Email Reply Panel */}
          {selected && selectedMeta && (
            <div className="xl:col-span-7 bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ivory-deep pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#142C3E] bg-ivory px-2.5 py-1 rounded border border-ivory-deep">
                      {String(selected.referenceCode)}
                    </span>
                    <span className="badge-gold text-[10px]">{selectedMeta.category}</span>
                    <span className={cn(
                      'rounded px-2 py-0.5 text-[10px] font-bold uppercase border',
                      selectedMeta.priority === 'URGENT' || selectedMeta.priority === 'HIGH'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200',
                    )}>
                      {selectedMeta.priority} Priority
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-forest pt-1">{selectedMeta.subject}</h3>
                </div>
                <select
                  value={String(selected.leadStatus)}
                  onChange={(e) => statusMut.mutate({ id: String(selected.id), leadStatus: e.target.value })}
                  className="input-luxury h-9 text-xs w-48"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                  ))}
                </select>
              </div>

              {/* Requester Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-[#FAF8F4] rounded-xl p-4 border border-ivory-deep">
                <div>
                  <span className="text-[10px] uppercase text-muted block">Requester</span>
                  <span className="font-bold text-forest">{String(selected.contactName)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-muted block">Email</span>
                  <span className="font-semibold text-charcoal inline-flex items-center gap-1 break-all">
                    <Mail className="h-3 w-3 text-gold-dark shrink-0" /> {String(selected.contactEmail)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-muted block">Phone</span>
                  <span className="font-semibold text-charcoal inline-flex items-center gap-1">
                    <Phone className="h-3 w-3 text-gold-dark shrink-0" /> {String(selected.contactPhone)}
                  </span>
                </div>
                {selectedMeta.business && (
                  <div>
                    <span className="text-[10px] uppercase text-muted block">Business / Property</span>
                    <span className="font-bold text-[#087E83]">
                      {selectedMeta.business}
                      {selectedMeta.property ? ` · ${selectedMeta.property}` : ''}
                    </span>
                  </div>
                )}
              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-gold-dark" /> Ticket Message
                </p>
                <div className="rounded-xl border border-ivory-deep bg-white p-4 text-sm text-charcoal whitespace-pre-wrap leading-relaxed">
                  {selectedMeta.body || String(selected.specialRequirements || '—')}
                </div>
              </div>

              {/* Activity / Reply History */}
              {Array.isArray(selected.activities) && selected.activities.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Response &amp; Activity Log</p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {(selected.activities as Array<Record<string, unknown>>).map((act) => (
                      <div key={String(act.id)} className="rounded-lg bg-ivory/70 border border-ivory-deep px-3 py-2 text-xs">
                        <div className="flex justify-between gap-2 text-[10px] text-muted font-semibold mb-0.5">
                          <span>{String(act.activityType || 'NOTE')}</span>
                          <span>{new Date(String(act.createdAt)).toLocaleString('en-IN')}</span>
                        </div>
                        <p className="text-charcoal whitespace-pre-wrap">{String(act.summary)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Email Reply Box */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!replyText.trim()) return;
                  replyMut.mutate();
                }}
                className="border-t border-ivory-deep pt-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-forest">
                    Reply via Email to {String(selected.contactEmail)}
                  </label>
                  <select
                    value={replyStatus}
                    onChange={(e) => setReplyStatus(e.target.value)}
                    className="input-luxury h-8 text-xs w-44"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>Set: {s.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
                <textarea
                  required
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Write your official response to ${String(selected.contactName)}...`}
                  className="input-luxury h-auto py-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={replyMut.isPending || !replyText.trim()}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50',
                    isPartner ? 'bg-[#087E83] hover:bg-[#06666A]' : 'bg-[#142C3E] hover:bg-[#1E3F58]',
                  )}
                >
                  {replyMut.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                  {replyMut.isPending ? 'Sending Email...' : 'Send Reply Email & Log'}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
