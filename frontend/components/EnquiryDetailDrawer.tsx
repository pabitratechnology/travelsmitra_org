'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  FileText,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Users,
  X,
} from 'lucide-react';
import { formatInr } from '@/lib/utils';

interface EnquiryDetailDrawerProps {
  enquiry: Record<string, unknown> | null;
  onClose: () => void;
  isAdmin?: boolean;
  onStatusChange?: (id: string, leadStatus: string) => void;
  onAddNote?: (id: string, summary: string) => Promise<void> | void;
  onConvertToQuotation?: (enquiry: Record<string, unknown>) => void;
}

export function EnquiryDetailDrawer({
  enquiry,
  onClose,
  isAdmin = false,
  onStatusChange,
  onAddNote,
  onConvertToQuotation,
}: EnquiryDetailDrawerProps) {
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!enquiry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [enquiry, onClose]);

  const hotel = enquiry?.hotel as { name?: string; city?: string } | null | undefined;
  const venue = enquiry?.weddingVenue as { name?: string; city?: string } | null | undefined;
  const activities = (enquiry?.activities as Array<{ id: string; activityType: string; summary: string; createdAt: string }>) || [];

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim() || !enquiry || !onAddNote) return;
    setSavingNote(true);
    try {
      await onAddNote(String(enquiry.id), note.trim());
      setNote('');
    } finally {
      setSavingNote(false);
    }
  };

  const formatDate = (val: unknown) => {
    if (!val) return '-';
    const d = new Date(String(val));
    return Number.isNaN(d.getTime()) ? String(val) : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {enquiry && (
        <div className="fixed inset-0 z-[100] !m-0 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-xl bg-white h-full shadow-2xl border-l border-ivory-deep flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-forest-dark text-white px-6 py-5 flex items-start justify-between gap-4 border-b border-gold/30">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="font-mono text-xs font-bold text-amber-300 bg-white/10 px-2.5 py-0.5 rounded-md">
                    {String(enquiry.referenceCode)}
                  </span>
                  <span className="rounded-md bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-white">
                    {String(enquiry.type)}
                  </span>
                </div>
                <h2 className="font-serif text-2xl font-semibold text-white">
                  {hotel?.name || venue?.name || String(enquiry.destinationText || 'Enquiry Details')}
                </h2>
                <p className="text-xs text-ivory/90 mt-0.5">
                  Submitted on {formatDate(enquiry.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#FAF8F4]">
              {/* Lead Status Control */}
              <div className="bg-white border border-ivory-deep rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-muted">
                    Current Lead Status
                  </span>
                  {!isAdmin && (
                    <span className="inline-block mt-1 badge-gold">
                      {String(enquiry.leadStatus)}
                    </span>
                  )}
                </div>
                {isAdmin && onStatusChange && (
                  <select
                    value={String(enquiry.leadStatus)}
                    onChange={(e) => onStatusChange(String(enquiry.id), e.target.value)}
                    className="rounded-md border border-forest/30 bg-ivory px-3 py-2 text-xs font-bold text-forest focus:border-gold focus:outline-none"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="FOLLOW_UP_REQUIRED">FOLLOW_UP_REQUIRED</option>
                    <option value="AVAILABILITY_CHECKING">AVAILABILITY_CHECKING</option>
                    <option value="QUOTATION_SENT">QUOTATION_SENT</option>
                    <option value="NEGOTIATION">NEGOTIATION</option>
                    <option value="BOOKING_CONFIRMED">BOOKING_CONFIRMED</option>
                    <option value="LOST">LOST</option>
                  </select>
                )}
              </div>

              {/* Contact Card */}
              <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                  Contact Information
                </h3>
                <p className="text-base font-bold text-forest">{String(enquiry.contactName)}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-charcoal">
                  <span className="inline-flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gold-dark shrink-0" />
                    <span className="truncate">{String(enquiry.contactEmail)}</span>
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gold-dark shrink-0" />
                    {String(enquiry.contactPhone)}
                  </span>
                </div>
              </div>

              {/* Stay / Event Specifications */}
              <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                  Stay / Event Specifications
                </h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-muted flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> Destination
                    </span>
                    <p className="font-semibold text-forest mt-0.5">
                      {hotel?.city || venue?.city || String(enquiry.destinationText || '-')}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-muted flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> Capacity
                    </span>
                    <p className="font-semibold text-forest mt-0.5">
                      {enquiry.guestCount
                        ? `${enquiry.guestCount} guests`
                        : `${enquiry.adults ?? 2} adults, ${enquiry.children ?? 0} children`}
                    </p>
                  </div>
                  {enquiry.checkInDate ? (
                    <>
                      <div>
                        <span className="text-xs text-muted flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> Check-In
                        </span>
                        <p className="font-semibold text-forest mt-0.5">
                          {formatDate(enquiry.checkInDate)}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-muted flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> Check-Out
                        </span>
                        <p className="font-semibold text-forest mt-0.5">
                          {formatDate(enquiry.checkOutDate)}
                        </p>
                      </div>
                    </>
                  ) : (
                    enquiry.eventDateRange ? (
                      <div className="col-span-2">
                        <span className="text-xs text-muted flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> Event Date Range
                        </span>
                        <p className="font-semibold text-forest mt-0.5">
                          {String(enquiry.eventDateRange)}
                        </p>
                      </div>
                    ) : null
                  )}
                  <div>
                    <span className="text-xs text-muted">Rooms Requested</span>
                    <p className="font-semibold text-forest mt-0.5">
                      {String(enquiry.roomsRequested ?? 1)} room(s)
                    </p>
                  </div>
                  {enquiry.approximateBudget ? (
                    <div>
                      <span className="text-xs text-muted">Approx. Budget</span>
                      <p className="font-semibold text-forest mt-0.5">
                        {formatInr(enquiry.approximateBudget as number)}
                      </p>
                    </div>
                  ) : null}
                </div>

                {/* Wedding Service Flags */}
                {enquiry.type === 'WEDDING' && (
                  <div className="pt-3 border-t border-ivory-deep flex flex-wrap gap-2">
                    {[
                      { flag: enquiry.needsAccommodation, label: 'Accommodation' },
                      { flag: enquiry.needsCatering, label: 'Catering' },
                      { flag: enquiry.needsDecoration, label: 'Decoration' },
                      { flag: enquiry.needsPhotography, label: 'Photography' },
                    ]
                      .filter((s) => Boolean(s.flag))
                      .map((s) => (
                        <span
                          key={s.label}
                          className="inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-900"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> {s.label}
                        </span>
                      ))}
                  </div>
                )}
              </div>

              {/* Special Requirements */}
              <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-widest text-gold-dark flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5" /> Special Requirements
                </h3>
                <p className="text-sm text-charcoal leading-relaxed">
                  {String(enquiry.specialRequirements || 'No special requirements noted.')}
                </p>
              </div>

              {/* Admin Activity Timeline + Note Composer */}
              {isAdmin && (
                <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4">
                  {onConvertToQuotation && (
                    <button
                      type="button"
                      onClick={() => onConvertToQuotation(enquiry)}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#B85C32] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#9E4A25]"
                    >
                      <FileText className="h-4 w-4" />
                      Create / Convert to 2-Page Quotation →
                    </button>
                  )}
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gold-dark">
                    CRM Activity Timeline
                  </h3>

                  <form onSubmit={handleSaveNote} className="flex gap-2">
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Log call summary, quote sent, or follow-up note..."
                      className="input-luxury h-10 text-xs flex-1"
                    />
                    <button
                      type="submit"
                      disabled={savingNote || !note.trim()}
                      className="btn-gold h-10 px-4 text-xs shrink-0"
                    >
                      <Send className="h-3.5 w-3.5" /> Add
                    </button>
                  </form>

                  {activities.length === 0 ? (
                    <p className="text-xs text-muted">No logged activities yet.</p>
                  ) : (
                    <div className="space-y-3 pt-1">
                      {activities.map((a) => (
                        <div
                          key={a.id}
                          className="border-l-2 border-gold pl-3 py-1"
                        >
                          <p className="text-xs font-semibold text-forest">{a.summary}</p>
                          <p className="text-[11px] text-muted mt-0.5">
                            {a.activityType} · {formatDate(a.createdAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
