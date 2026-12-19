'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileText,
  Mail,
  Plus,
  Printer,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { TravelMitraLogo } from '@/components/TravelMitraLogo';
import { dashboardService } from '@/services/catalog.service';

export interface QuotationLineItem {
  id: string;
  hotelId?: string;
  hotelName: string;
  roomCategory: string;
  mealPlan: string;
  roomsOrQty: number;
  nightsOrDays: number;
  unitRate: number;
}

export interface AdminQuotationBuilderProps {
  enquiries: Record<string, unknown>[];
  hotels: Record<string, unknown>[];
  initialEnquiry?: Record<string, unknown> | null;
  onQuotationSent?: () => void;
}

const DEFAULT_INCLUSIONS = [
  'Accommodation in selected luxury room / suite category as per itinerary',
  'Daily buffet breakfast & selected meal plan (EP/CP/MAP/AP) at the property',
  'Welcome non-alcoholic drink on arrival & complimentary Wi-Fi access',
  'Dedicated Hotel Travel Mitra concierge desk support until check-out',
  'All standard property amenities (pool, fitness centre & parking, subject to hotel policy)',
].join('\n');

const DEFAULT_EXCLUSIONS = [
  'Airfare, railway tickets, airport transfers or private sightseeing cabs unless specified',
  'Extra beds, early check-in / late check-out charges beyond standard hotel hours',
  'Room service, minibar, laundry, spa treatments & personal incidental expenses',
  'Optional event decor, DJ/sound licensing or external vendor fees not listed above',
].join('\n');

const DEFAULT_CANCELLATION =
  '• 30+ days prior to check-in / event date: 90% refund of advance paid (10% processing fee).\n' +
  '• 15–29 days prior to check-in / event date: 50% refund or 100% credit note valid for 6 months.\n' +
  '• Less than 15 days / No-show: Non-refundable as rooms & banquet inventory are blocked exclusively.';

const DEFAULT_TERMS =
  '1. Rates quoted are valid until the Validity Date mentioned on Page 1 and are subject to room/venue availability at the time of confirmation.\n' +
  '2. Confirmation is guaranteed only upon receipt of the booking advance and written approval.\n' +
  '3. Standard hotel check-in is 14:00 hrs and check-out is 11:00 hrs. Valid Government Photo ID is mandatory for all guests at check-in.\n' +
  '4. GST & statutory hospitality taxes are charged as per prevailing Government of India slabs.';

const DEFAULT_PAYMENT_NOTES =
  'Booking Advance is payable via UPI / NEFT / RTGS / Payment Link upon approval. Balance payment is due 7 days prior to check-in or at check-in as confirmed by the desk.';

const MEAL_PLANS = [
  'CP (Room + Breakfast)',
  'MAP (Breakfast + Dinner)',
  'AP (All Meals)',
  'EP (Room Only)',
  'Per-Plate Event Menu',
  'Full Venue Rental',
];

function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(amount || 0));
}

function toInputDate(value: unknown): string {
  if (!value) return '';
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function computeNights(startIso: string, endIso: string): number {
  if (!startIso || !endIso) return 1;
  const s = new Date(startIso);
  const e = new Date(endIso);
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 1;
}

export function AdminQuotationBuilder({
  enquiries,
  hotels,
  initialEnquiry,
  onQuotationSent,
}: AdminQuotationBuilderProps) {
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string>('');
  const [quotationNumber, setQuotationNumber] = useState<string>(
    `HTM-QT-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
  );
  const [validUntil, setValidUntil] = useState<string>(addDaysIso(7));
  const [clientName, setClientName] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [destination, setDestination] = useState<string>('Puri, Odisha');
  const [checkInDate, setCheckInDate] = useState<string>('');
  const [checkOutDate, setCheckOutDate] = useState<string>('');
  const [guestsSummary, setGuestsSummary] = useState<string>('2 Adults · 1 Room');
  const [specialNotes, setSpecialNotes] = useState<string>('');

  const [items, setItems] = useState<QuotationLineItem[]>([
    {
      id: 'item-1',
      hotelId: '',
      hotelName: 'Luxury Coastal Resort',
      roomCategory: 'Deluxe Sea View Room',
      mealPlan: 'CP (Room + Breakfast)',
      roomsOrQty: 1,
      nightsOrDays: 2,
      unitRate: 6500,
    },
  ]);

  const [discount, setDiscount] = useState<number>(0);
  const [serviceFee, setServiceFee] = useState<number>(0);
  const [gstPercent, setGstPercent] = useState<number>(12);
  const [advancePercent, setAdvancePercent] = useState<number>(30);

  const [inclusionsText, setInclusionsText] = useState<string>(DEFAULT_INCLUSIONS);
  const [exclusionsText, setExclusionsText] = useState<string>(DEFAULT_EXCLUSIONS);
  const [cancellationPolicy, setCancellationPolicy] = useState<string>(DEFAULT_CANCELLATION);
  const [termsAndConditions, setTermsAndConditions] = useState<string>(DEFAULT_TERMS);
  const [paymentNotes, setPaymentNotes] = useState<string>(DEFAULT_PAYMENT_NOTES);

  const [sending, setSending] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const applyEnquiryToBuilder = (enq: Record<string, unknown>) => {
    const id = String(enq.id || '');
    const ref = String(enq.referenceCode || id.slice(0, 6)).replace(/^TM-/, '');
    const hotelObj = (enq.hotel as Record<string, unknown> | undefined) || undefined;
    const startIso = toInputDate(enq.checkInDate || enq.eventDate);
    const endIso = toInputDate(enq.checkOutDate);
    const nights = computeNights(startIso, endIso);
    const rooms = Number(enq.roomsRequested || 1) || 1;
    const adults = Number(enq.adultsCount || 2) || 2;
    const children = Number(enq.childrenCount || 0) || 0;
    const expectedGuests = Number(enq.expectedGuests || 0);

    setSelectedEnquiryId(id);
    setQuotationNumber(`HTM-QT-${ref}`);
    setClientName(String(enq.contactName || ''));
    setClientEmail(String(enq.contactEmail || ''));
    setClientPhone(String(enq.contactPhone || ''));
    setDestination(
      String(
        hotelObj?.city ||
          enq.preferredDestination ||
          enq.eventCity ||
          'Odisha',
      ),
    );
    setCheckInDate(startIso);
    setCheckOutDate(endIso);
    setGuestsSummary(
      expectedGuests > 0
        ? `${expectedGuests} Event Guests · ${rooms} Rooms`
        : `${adults} Adults${children > 0 ? `, ${children} Children` : ''} · ${rooms} Room${rooms > 1 ? 's' : ''}`,
    );
    setSpecialNotes(String(enq.specialRequests || enq.message || ''));
    setStatusMsg(null);

    if (hotelObj && hotelObj.name) {
      const baseRate = Number(hotelObj.basePrice || 0) > 0 ? Number(hotelObj.basePrice) : 5500;
      setItems([
        {
          id: `item-${Date.now()}`,
          hotelId: String(hotelObj.id || ''),
          hotelName: String(hotelObj.name),
          roomCategory: String(enq.type) === 'WEDDING' || String(enq.type) === 'BANQUET'
            ? 'Venue & Room Block Package'
            : 'Deluxe Category Room',
          mealPlan: String(enq.type) === 'WEDDING' ? 'Per-Plate Event Menu' : 'CP (Room + Breakfast)',
          roomsOrQty: rooms,
          nightsOrDays: nights,
          unitRate: baseRate,
        },
      ]);
    }
  };

  useEffect(() => {
    if (initialEnquiry && initialEnquiry.id) {
      applyEnquiryToBuilder(initialEnquiry);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEnquiry?.id]);

  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + Number(item.roomsOrQty || 0) * Number(item.nightsOrDays || 0) * Number(item.unitRate || 0),
      0,
    );
    const afterDiscount = Math.max(0, subtotal - Number(discount || 0)) + Number(serviceFee || 0);
    const gstAmount = (afterDiscount * Number(gstPercent || 0)) / 100;
    const grandTotal = Math.round(afterDiscount + gstAmount);
    const advanceAmount = Math.round((grandTotal * Number(advancePercent || 0)) / 100);
    const balanceAmount = Math.max(0, grandTotal - advanceAmount);
    return { subtotal, gstAmount, grandTotal, advanceAmount, balanceAmount };
  }, [items, discount, serviceFee, gstPercent, advancePercent]);

  const inclusionsList = useMemo(
    () => inclusionsText.split('\n').map((s) => s.trim()).filter(Boolean),
    [inclusionsText],
  );
  const exclusionsList = useMemo(
    () => exclusionsText.split('\n').map((s) => s.trim()).filter(Boolean),
    [exclusionsText],
  );

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${prev.length + 1}`,
        hotelId: '',
        hotelName: hotels[0] ? String(hotels[0].name || 'Partner Hotel') : 'Partner Hotel',
        roomCategory: 'Premium Room / Event Space',
        mealPlan: 'CP (Room + Breakfast)',
        roomsOrQty: 1,
        nightsOrDays: computeNights(checkInDate, checkOutDate),
        unitRate: hotels[0] && Number(hotels[0].basePrice || 0) > 0 ? Number(hotels[0].basePrice) : 5000,
      },
    ]);
  };

  const handleUpdateItem = (id: string, patch: Partial<QuotationLineItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.id !== id) : prev));
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleSendQuotationEmail = async () => {
    if (!selectedEnquiryId) {
      setStatusMsg({
        type: 'error',
        text: 'Please select a CRM Lead first (top dropdown) so we can link and email this quotation.',
      });
      return;
    }
    if (!clientEmail.trim()) {
      setStatusMsg({ type: 'error', text: 'Client email address is required.' });
      return;
    }
    setSending(true);
    setStatusMsg(null);
    try {
      const payload = {
        quotationNumber,
        validUntil,
        clientName,
        clientEmail,
        clientPhone,
        destination,
        checkInDate,
        checkOutDate,
        guestsSummary,
        items: items.map((it) => ({
          hotelName: it.hotelName,
          roomCategory: it.roomCategory,
          mealPlan: it.mealPlan,
          roomsOrQty: it.roomsOrQty,
          nightsOrDays: it.nightsOrDays,
          unitRate: it.unitRate,
          lineTotal: it.roomsOrQty * it.nightsOrDays * it.unitRate,
        })),
        subtotal: totals.subtotal,
        discount,
        serviceFee,
        gstPercent,
        gstAmount: totals.gstAmount,
        grandTotal: totals.grandTotal,
        advancePercent,
        advanceAmount: totals.advanceAmount,
        balanceAmount: totals.balanceAmount,
        inclusions: inclusionsList,
        exclusions: exclusionsList,
        cancellationPolicy,
        termsAndConditions,
        paymentNotes,
      };
      const res = await dashboardService.sendEnquiryQuotation(selectedEnquiryId, payload);
      setStatusMsg({
        type: 'success',
        text: res.message || `Quotation ${quotationNumber} sent to ${clientEmail} and lead updated to QUOTED.`,
      });
      onQuotationSent?.();
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to send quotation email.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #tm-quotation-print-area,
          #tm-quotation-print-area * {
            visibility: visible;
          }
          #tm-quotation-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .tm-quote-page-1 {
            page-break-after: always;
            break-after: page;
            box-shadow: none !important;
            border: none !important;
          }
          .tm-quote-page-2 {
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>

      {/* Top Action Header */}
      <div className="print:hidden flex flex-col gap-3 rounded-2xl border border-[#10253A]/10 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#B85C32]">
            <Sparkles className="h-3.5 w-3.5" />
            Lead-to-Quotation Studio · 2-Page Luxury Format
          </div>
          <h2 className="mt-1 text-xl font-bold text-[#10253A]">
            Quotation Builder & Live A4 Proposal Preview
          </h2>
          <p className="text-xs text-[#667085]">
            Convert any guest or wedding lead into a 2-page branded quotation with itemized hotels, plans, inclusions & T&C.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handlePrintPdf}
            className="inline-flex items-center gap-2 rounded-xl border border-[#10253A]/20 bg-[#F8F6F2] px-4 py-2.5 text-xs font-semibold text-[#10253A] transition hover:bg-[#10253A] hover:text-white"
          >
            <Printer className="h-4 w-4" />
            Print / Save 2-Page PDF
          </button>
          <button
            type="button"
            onClick={handleSendQuotationEmail}
            disabled={sending}
            className="inline-flex items-center gap-2 rounded-xl bg-[#B85C32] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#9E4A25] disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {sending ? 'Sending Quotation...' : 'Send Quotation Email'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`print:hidden flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
            statusMsg.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Split Screen: Left Builder Controls | Right Live 2-Page Preview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT PANEL: BUILDER CONTROLS */}
        <div className="print:hidden space-y-5 xl:col-span-5">
          {/* 1. Convert Lead Auto-Fill */}
          <div className="rounded-2xl border border-[#C6A15B]/35 bg-[#FBF9F5] p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#10253A]">
                1. Import From CRM Lead
              </label>
              <button
                type="button"
                onClick={() => {
                  setSelectedEnquiryId('');
                  setClientName('');
                  setClientEmail('');
                  setClientPhone('');
                  setSpecialNotes('');
                  setStatusMsg(null);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#667085] hover:text-[#10253A]"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>
            <select
              value={selectedEnquiryId}
              onChange={(e) => {
                const found = enquiries.find((item) => String(item.id) === e.target.value);
                if (found) applyEnquiryToBuilder(found);
                else setSelectedEnquiryId('');
              }}
              className="mt-2 w-full rounded-xl border border-[#10253A]/15 bg-white px-3 py-2.5 text-xs font-medium text-[#10253A] outline-none focus:border-[#B85C32]"
            >
              <option value="">-- Select a Lead to Auto-Fill Details --</option>
              {enquiries.map((enq) => {
                const hotelObj = enq.hotel as Record<string, unknown> | undefined;
                return (
                  <option key={String(enq.id)} value={String(enq.id)}>
                    {String(enq.referenceCode || 'LEAD')} · {String(enq.contactName || 'Guest')} ·{' '}
                    {String(hotelObj?.name || enq.preferredDestination || enq.type || 'Enquiry')}
                  </option>
                );
              })}
            </select>
          </div>

          {/* 2. Quotation & Guest Details */}
          <div className="rounded-2xl border border-[#10253A]/10 bg-white p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#10253A]">
              <FileText className="h-4 w-4 text-[#B85C32]" />
              2. Client & Itinerary Details
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Quotation No.</label>
                <input
                  value={quotationNumber}
                  onChange={(e) => setQuotationNumber(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Valid Until</label>
                <input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Guest / Client Name</label>
                <input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Balaram Samantara"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Client Email</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@example.com"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Phone / WhatsApp</label>
                <input
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Destination</label>
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Puri / Bhubaneswar / Goa"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Check-In / Event Date</label>
                <input
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Check-Out Date</label>
                <input
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#667085]">Guests & Rooms Summary</label>
                <input
                  value={guestsSummary}
                  onChange={(e) => setGuestsSummary(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#667085]">Special Requirements / Note</label>
                <textarea
                  rows={2}
                  value={specialNotes}
                  onChange={(e) => setSpecialNotes(e.target.value)}
                  placeholder="Early check-in, sea-facing rooms, Jain meals, mandap setup..."
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                />
              </div>
            </div>
          </div>

          {/* 3. Hotels, Rooms & Plans */}
          <div className="rounded-2xl border border-[#10253A]/10 bg-white p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#10253A]">
                <Building2 className="h-4 w-4 text-[#087E83]" />
                3. Hotels, Venues & Meal Plans
              </div>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 rounded-lg bg-[#10253A] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1C3854]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Hotel Row
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, index) => (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-[#FBF9F5] p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#B85C32]">
                      Item #{index + 1}
                    </span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        className="text-rose-600 hover:text-rose-700"
                        title="Remove row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <select
                        value={item.hotelId || ''}
                        onChange={(e) => {
                          const h = hotels.find((x) => String(x.id) === e.target.value);
                          if (h) {
                            handleUpdateItem(item.id, {
                              hotelId: String(h.id),
                              hotelName: String(h.name || ''),
                              unitRate: Number(h.basePrice || 0) > 0 ? Number(h.basePrice) : item.unitRate,
                            });
                          } else {
                            handleUpdateItem(item.id, { hotelId: '' });
                          }
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                      >
                        <option value="">-- Quick-pick listed hotel (optional) --</option>
                        {hotels.map((h) => (
                          <option key={String(h.id)} value={String(h.id)}>
                            {String(h.name)} ({String(h.city || 'India')})
                          </option>
                        ))}
                      </select>
                    </div>
                    <input
                      value={item.hotelName}
                      onChange={(e) => handleUpdateItem(item.id, { hotelName: e.target.value })}
                      placeholder="Hotel / Venue Name"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                    />
                    <input
                      value={item.roomCategory}
                      onChange={(e) => handleUpdateItem(item.id, { roomCategory: e.target.value })}
                      placeholder="Room Category / Hall"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                    />
                    <select
                      value={item.mealPlan}
                      onChange={(e) => handleUpdateItem(item.id, { mealPlan: e.target.value })}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                    >
                      {MEAL_PLANS.map((plan) => (
                        <option key={plan} value={plan}>
                          {plan}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-3 gap-1.5">
                      <div>
                        <label className="block text-[10px] text-[#667085]">Qty</label>
                        <input
                          type="number"
                          min={1}
                          value={item.roomsOrQty}
                          onChange={(e) => handleUpdateItem(item.id, { roomsOrQty: Math.max(1, Number(e.target.value || 1)) })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-[#10253A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#667085]">Nights</label>
                        <input
                          type="number"
                          min={1}
                          value={item.nightsOrDays}
                          onChange={(e) => handleUpdateItem(item.id, { nightsOrDays: Math.max(1, Number(e.target.value || 1)) })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-[#10253A]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#667085]">Rate (₹)</label>
                        <input
                          type="number"
                          min={0}
                          value={item.unitRate}
                          onChange={(e) => handleUpdateItem(item.id, { unitRate: Math.max(0, Number(e.target.value || 0)) })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-[#10253A]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pricing Controls */}
            <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Discount (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={discount}
                  onChange={(e) => setDiscount(Math.max(0, Number(e.target.value || 0)))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Service Fee (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={serviceFee}
                  onChange={(e) => setServiceFee(Math.max(0, Number(e.target.value || 0)))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">GST (%)</label>
                <input
                  type="number"
                  min={0}
                  max={28}
                  value={gstPercent}
                  onChange={(e) => setGstPercent(Math.max(0, Number(e.target.value || 0)))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#10253A]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#667085]">Advance (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={advancePercent}
                  onChange={(e) => setAdvancePercent(Math.max(0, Math.min(100, Number(e.target.value || 0))))}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#10253A]"
                />
              </div>
            </div>
          </div>

          {/* 4. Page 2: Inclusions, Exclusions & Terms */}
          <div className="rounded-2xl border border-[#10253A]/10 bg-white p-4 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#10253A]">
              <Mail className="h-4 w-4 text-[#C6A15B]" />
              4. Page 2 · Inclusions & Terms & Conditions
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#667085]">
                Inclusions (one per line)
              </label>
              <textarea
                rows={4}
                value={inclusionsText}
                onChange={(e) => setInclusionsText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#667085]">
                Exclusions (one per line)
              </label>
              <textarea
                rows={3}
                value={exclusionsText}
                onChange={(e) => setExclusionsText(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#667085]">
                Cancellation & Refund Policy
              </label>
              <textarea
                rows={3}
                value={cancellationPolicy}
                onChange={(e) => setCancellationPolicy(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#667085]">
                Terms & Conditions
              </label>
              <textarea
                rows={4}
                value={termsAndConditions}
                onChange={(e) => setTermsAndConditions(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#667085]">
                Payment & Bank Instructions
              </label>
              <textarea
                rows={2}
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
              />
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: LIVE 2-PAGE A4 LUXURY QUOTATION PREVIEW */}
        <div id="tm-quotation-print-area" className="space-y-6 xl:col-span-7">
          {/* ================= PAGE 1 ================= */}
          <div className="tm-quote-page-1 overflow-hidden rounded-2xl border border-[#10253A]/15 bg-white shadow-lg">
            {/* Luxury Brand Header */}
            <div className="bg-[#10253A] px-6 py-5 text-white border-b-4 border-[#C6A15B]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white p-1.5">
                    <TravelMitraLogo compact />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
                      Official Hospitality Proposal
                    </p>
                    <h3 className="text-lg font-bold tracking-tight text-white">
                      Hotel Travel Mitra
                    </h3>
                    <p className="text-[11px] text-slate-300">
                      +91 89262 56472 · +91 83390 15475 · hoteltravelmitra@gmail.com
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="inline-block rounded-full border border-[#C6A15B]/50 bg-[#C6A15B]/15 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#F5DEB3]">
                    Page 1 of 2 · Tariff Summary
                  </span>
                  <p className="mt-1.5 text-sm font-bold text-white">{quotationNumber}</p>
                  <p className="text-[11px] text-slate-300">
                    Issued: {new Date().toLocaleDateString('en-IN')} · Valid Till: {validUntil || '7 Days'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              {/* Guest & Stay Box */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#C6A15B]/30 bg-[#FBF9F5] p-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#B85C32]">
                    Prepared Exclusively For
                  </p>
                  <p className="mt-1 text-base font-bold text-[#10253A]">
                    {clientName || 'Valued Guest'}
                  </p>
                  <p className="text-xs text-[#475467]">{clientEmail || 'Email pending'}</p>
                  <p className="text-xs text-[#475467]">{clientPhone || 'Phone pending'}</p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#087E83]">
                    Itinerary & Party Details
                  </p>
                  <p className="mt-1 text-xs font-semibold text-[#10253A]">
                    Destination: {destination || 'Odisha / India'}
                  </p>
                  <p className="text-xs text-[#475467]">
                    Dates: {checkInDate || 'TBD'} {checkOutDate ? `→ ${checkOutDate}` : ''}
                  </p>
                  <p className="text-xs text-[#475467]">{guestsSummary}</p>
                </div>
              </div>

              {/* Itemized Tariff Table */}
              <div>
                <h4 className="mb-2 border-b-2 border-[#C6A15B] pb-1 text-xs font-bold uppercase tracking-wider text-[#10253A]">
                  Selected Hotels, Rooms & Meal Plans
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-[#10253A] text-[10px] uppercase tracking-wider text-white">
                        <th className="px-3 py-2.5">Hotel / Venue & Category</th>
                        <th className="px-3 py-2.5">Plan</th>
                        <th className="px-2 py-2.5 text-center">Qty</th>
                        <th className="px-2 py-2.5 text-center">Nights</th>
                        <th className="px-3 py-2.5 text-right">Rate</th>
                        <th className="px-3 py-2.5 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {items.map((item, idx) => {
                        const lineTotal = item.roomsOrQty * item.nightsOrDays * item.unitRate;
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/70">
                            <td className="px-3 py-2.5">
                              <p className="font-bold text-[#10253A]">
                                {idx + 1}. {item.hotelName || 'Partner Property'}
                              </p>
                              <p className="text-[11px] text-[#667085]">{item.roomCategory}</p>
                            </td>
                            <td className="px-3 py-2.5 text-[11px] text-[#344054]">{item.mealPlan}</td>
                            <td className="px-2 py-2.5 text-center font-medium text-[#10253A]">
                              {item.roomsOrQty}
                            </td>
                            <td className="px-2 py-2.5 text-center font-medium text-[#10253A]">
                              {item.nightsOrDays}
                            </td>
                            <td className="px-3 py-2.5 text-right text-[#344054]">
                              ₹{formatInr(item.unitRate)}
                            </td>
                            <td className="px-3 py-2.5 text-right font-bold text-[#10253A]">
                              ₹{formatInr(lineTotal)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Notes + Financial Summary */}
              <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-12">
                <div className="sm:col-span-6 space-y-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#10253A]">
                      Special Guest Requests
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475467]">
                      {specialNotes || 'Standard luxury hospitality setup & priority check-in coordination.'}
                    </p>
                  </div>
                </div>
                <div className="sm:col-span-6">
                  <div className="rounded-xl border border-[#C6A15B]/40 bg-[#FBF9F5] p-4 space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#475467]">
                      <span>Package Subtotal</span>
                      <span>₹{formatInr(totals.subtotal)}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-[#087E83]">
                        <span>Privilege Discount</span>
                        <span>- ₹{formatInr(discount)}</span>
                      </div>
                    )}
                    {serviceFee > 0 && (
                      <div className="flex justify-between text-[#475467]">
                        <span>Concierge / Coordination Fee</span>
                        <span>₹{formatInr(serviceFee)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#475467]">
                      <span>GST ({gstPercent}%)</span>
                      <span>₹{formatInr(totals.gstAmount)}</span>
                    </div>
                    <div className="flex justify-between border-t-2 border-[#10253A] pt-2 text-sm font-bold text-[#10253A]">
                      <span>Grand Total</span>
                      <span className="text-[#B85C32]">₹{formatInr(totals.grandTotal)}</span>
                    </div>
                    <div className="flex justify-between pt-1 text-[11px] font-semibold text-[#10253A]">
                      <span>Booking Advance ({advancePercent}%)</span>
                      <span>₹{formatInr(totals.advanceAmount)}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-[#667085]">
                      <span>Balance Payable</span>
                      <span>₹{formatInr(totals.balanceAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-[#F8F6F2] px-6 py-3 text-[11px] text-[#667085]">
              <span>Hotel Travel Mitra · Verified Concierge Quotation</span>
              <span className="font-semibold text-[#10253A]">Page 1 of 2 · Continued on Next Page →</span>
            </div>
          </div>

          {/* ================= PAGE 2 ================= */}
          <div className="tm-quote-page-2 overflow-hidden rounded-2xl border border-[#10253A]/15 bg-white shadow-lg">
            {/* Continuation Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#10253A] px-6 py-3.5 text-white border-b-2 border-[#C6A15B]">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#C6A15B]">
                  Hotel Travel Mitra
                </span>
                <span className="text-xs text-slate-300">· {quotationNumber}</span>
              </div>
              <span className="rounded-full border border-[#C6A15B]/50 bg-[#C6A15B]/15 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[#F5DEB3]">
                Page 2 of 2 · Inclusions & Terms
              </span>
            </div>

            <div className="p-6 space-y-5">
              {/* Inclusions & Exclusions */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#087E83]">
                    ✓ Package Inclusions
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#344054]">
                    {inclusionsList.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 font-bold text-[#087E83]">•</span>
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-rose-200/80 bg-rose-50/40 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-rose-700">
                    ✕ Package Exclusions
                  </h4>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#344054]">
                    {exclusionsList.map((exc, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 font-bold text-rose-600">•</span>
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Cancellation Policy */}
              <div className="rounded-xl border border-[#C6A15B]/35 bg-[#FBF9F5] p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#10253A]">
                  Cancellation & Refund Policy
                </h4>
                <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#475467]">
                  {cancellationPolicy}
                </p>
              </div>

              {/* Terms & Conditions */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#10253A]">
                  Terms & Conditions
                </h4>
                <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#475467]">
                  {termsAndConditions}
                </p>
              </div>

              {/* Payment Notes & Acceptance */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#10253A]/15 bg-[#F8F6F2] p-4 sm:grid-cols-2">
                <div>
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#10253A]">
                    Payment & Confirmation Note
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#475467]">{paymentNotes}</p>
                </div>
                <div className="flex flex-col justify-between border-t border-slate-200 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#B85C32]">
                      Authorized Desk Signatory
                    </p>
                    <p className="mt-1 text-xs font-bold text-[#10253A]">
                      Hotel Travel Mitra Reservations Team
                    </p>
                    <p className="text-[11px] text-[#667085]">
                      https://www.hoteltravelmitra.com
                    </p>
                  </div>
                  <div className="mt-4 border-t border-dashed border-slate-300 pt-2 text-[11px] text-[#667085]">
                    Guest Acceptance Signature & Date
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-[#10253A] px-6 py-3 text-[11px] text-slate-300">
              <span>+91 89262 56472 · +91 83390 15475 · hoteltravelmitra@gmail.com</span>
              <span className="font-semibold text-[#C6A15B]">Page 2 of 2</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
