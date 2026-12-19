'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  BookmarkPlus,
  Building2,
  CalendarDays,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Eye,
  FileText,
  Landmark,
  Mail,
  MapPin,
  Pencil,
  Plus,
  Printer,
  QrCode,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
  Users,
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

export interface ItineraryDayItem {
  id: string;
  day: string;
  title: string;
  details: string;
}

export interface QuotationSource {
  kind: 'enquiry' | 'booking';
  record: Record<string, unknown>;
}

export interface AdminQuotationBuilderProps {
  hotels: Record<string, unknown>[];
  initialSource?: QuotationSource | null;
  onQuotationSent?: () => void;
}

type BuilderSectionTab = 'client' | 'hotels' | 'itinerary' | 'policies';

const DEFAULT_HIGHLIGHTS =
  '24×7 Dedicated Concierge · Verified GST Invoice · Priority Check-In · Flexible Meal Plans · Direct Property Confirmation';

const DEFAULT_INCLUSIONS = [
  'Accommodation in selected luxury room / suite category as per itinerary',
  'Daily buffet breakfast & selected meal plan (EP/CP/MAP/AP) at the property',
  'Welcome non-alcoholic drink on arrival & complimentary high-speed Wi-Fi',
  'Dedicated Hotel Travel Mitra concierge desk support until check-out',
  'Complimentary access to swimming pool, fitness centre & standard parking',
].join('\n');

const DEFAULT_EXCLUSIONS = [
  'Airfare, railway tickets, airport transfers or private sightseeing cabs unless specified',
  'Extra beds, early check-in / late check-out charges beyond standard hotel hours',
  'Room service, minibar, laundry, spa treatments & personal incidental expenses',
  'Optional event decor, DJ/sound licensing or external vendor fees not listed above',
].join('\n');

const DEFAULT_CHECKIN_POLICY =
  'Standard Check-In: 14:00 hrs | Check-Out: 11:00 hrs. Early check-in / late check-out is subject to availability. Children below 5 years stay complimentary sharing existing bedding; extra bed / child meal charges apply as per hotel tariff. Valid Govt. Photo ID required for all guests.';

const DEFAULT_CANCELLATION =
  '• 30+ days prior to check-in / event date: 90% refund of advance paid (10% processing fee).\n' +
  '• 15–29 days prior to check-in / event date: 50% refund or 100% credit note valid for 6 months.\n' +
  '• Less than 15 days / No-show: Non-refundable as rooms & banquet inventory are blocked exclusively.';

const DEFAULT_TERMS =
  '1. Rates quoted are valid until the Validity Date mentioned on Page 1 and are subject to room/venue availability at the time of confirmation.\n' +
  '2. Confirmation is guaranteed only upon receipt of the booking advance and written approval.\n' +
  '3. Any increase in statutory GST or local municipal taxes at the time of stay will be applicable as per Govt. of India rules.\n' +
  '4. All disputes are subject to Bhubaneswar, Odisha jurisdiction.';

const DEFAULT_PAYMENT_NOTES =
  'Booking Advance is payable via UPI / NEFT / RTGS / Payment Link upon approval. Balance payment is due 7 days prior to check-in or at the desk.';

const DEFAULT_BANK_DETAILS =
  'Account Name: Hotel Travel Mitra (Pabitra Technology)\nUPI / Desk Contact: +91 89262 56472 · hoteltravelmitra@gmail.com\nGST & Invoice: Verified Tax Invoice issued upon confirmation';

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
  hotels,
  initialSource,
  onQuotationSent,
}: AdminQuotationBuilderProps) {
  const qc = useQueryClient();
  const [viewMode, setViewMode] = useState<'list' | 'studio'>(initialSource ? 'studio' : 'list');
  const [showRecycleBin, setShowRecycleBin] = useState<boolean>(false);
  const [editorTab, setEditorTab] = useState<BuilderSectionTab>('client');
  const [currentQuotationId, setCurrentQuotationId] = useState<string>('');
  const [currentStatus, setCurrentStatus] = useState<string>('DRAFT');
  const [linkedEnquiryId, setLinkedEnquiryId] = useState<string>('');
  const [sourceBadge, setSourceBadge] = useState<string>('Custom Quotation');
  const [referenceCode, setReferenceCode] = useState<string>('DIRECT');
  const [ledgerFilter, setLedgerFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [sortOrder, setSortOrder] = useState<string>('NEWEST');
  const [ledgerSearch, setLedgerSearch] = useState<string>('');
  const [saving, setSaving] = useState<boolean>(false);
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  const { data: quotationsRes } = useQuery({
    queryKey: ['admin-quotations'],
    queryFn: () => dashboardService.listQuotations(),
  });
  const savedQuotations = quotationsRes?.data?.quotations ?? [];
  const trashedQuotations = quotationsRes?.data?.trashedQuotations ?? [];
  const savedPresets = quotationsRes?.data?.presets ?? [];
  const quotationStats = quotationsRes?.data?.stats ?? {
    total: 0,
    draft: 0,
    sent: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    trashed: 0,
    totalQuotedValue: 0,
    confirmedValue: 0,
    conversionRate: 0,
  };

  const [quotationNumber, setQuotationNumber] = useState<string>(
    `HTM-QT-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
  );
  const [validUntil, setValidUntil] = useState<string>(addDaysIso(7));
  const [packageTitle, setPackageTitle] = useState<string>('Luxury Hospitality & Stay Proposal');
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

  const [itineraryDays, setItineraryDays] = useState<ItineraryDayItem[]>([
    {
      id: 'day-1',
      day: 'Day 1',
      title: 'Arrival & Warm Welcome',
      details: 'Priority check-in at 14:00 hrs with refreshing welcome drinks, room allocation & leisure evening.',
    },
    {
      id: 'day-2',
      day: 'Day 2',
      title: 'Breakfast & Signature Experiences',
      details: 'Buffet breakfast at the main restaurant, curated property / local sightseeing or celebration schedule.',
    },
    {
      id: 'day-3',
      day: 'Day 3',
      title: 'Breakfast & Smooth Check-Out',
      details: 'Morning breakfast, concierge luggage assistance & check-out by 11:00 hrs.',
    },
  ]);

  const [discount, setDiscount] = useState<number>(0);
  const [serviceFee, setServiceFee] = useState<number>(0);
  const [gstPercent, setGstPercent] = useState<number>(12);
  const [advancePercent, setAdvancePercent] = useState<number>(30);

  const [highlightsText, setHighlightsText] = useState<string>(DEFAULT_HIGHLIGHTS);
  const [inclusionsText, setInclusionsText] = useState<string>(DEFAULT_INCLUSIONS);
  const [exclusionsText, setExclusionsText] = useState<string>(DEFAULT_EXCLUSIONS);
  const [checkInPolicy, setCheckInPolicy] = useState<string>(DEFAULT_CHECKIN_POLICY);
  const [cancellationPolicy, setCancellationPolicy] = useState<string>(DEFAULT_CANCELLATION);
  const [termsAndConditions, setTermsAndConditions] = useState<string>(DEFAULT_TERMS);
  const [paymentNotes, setPaymentNotes] = useState<string>(DEFAULT_PAYMENT_NOTES);
  const [bankAccountName, setBankAccountName] = useState<string>('Hotel Travel Mitra (Pabitra Technology)');
  const [bankName, setBankName] = useState<string>('State Bank of India');
  const [bankAccountNo, setBankAccountNo] = useState<string>('');
  const [bankIfsc, setBankIfsc] = useState<string>('');
  const [bankBranch, setBankBranch] = useState<string>('Bhubaneswar, Odisha');
  const [upiId, setUpiId] = useState<string>('8926256472@ybl');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [generatedUpiQr, setGeneratedUpiQr] = useState<string>('');
  const [autoGenerateUpiQr, setAutoGenerateUpiQr] = useState<boolean>(true);
  const [bankDetails, setBankDetails] = useState<string>(DEFAULT_BANK_DETAILS);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem('tm_quotation_bank_defaults');
      if (!raw) return;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (parsed.bankAccountName) setBankAccountName(String(parsed.bankAccountName));
      if (parsed.bankName) setBankName(String(parsed.bankName));
      if (parsed.bankAccountNo) setBankAccountNo(String(parsed.bankAccountNo));
      if (parsed.bankIfsc) setBankIfsc(String(parsed.bankIfsc));
      if (parsed.bankBranch) setBankBranch(String(parsed.bankBranch));
      if (parsed.upiId) setUpiId(String(parsed.upiId));
      if (parsed.qrCodeDataUrl) setQrCodeDataUrl(String(parsed.qrCodeDataUrl));
      if (typeof parsed.autoGenerateUpiQr === 'boolean') setAutoGenerateUpiQr(parsed.autoGenerateUpiQr);
    } catch {
      // ignore invalid storage
    }
  }, []);

  useEffect(() => {
    const lines = [
      `Account Name: ${bankAccountName || 'Hotel Travel Mitra'}`,
      bankName ? `Bank: ${bankName}${bankBranch ? ` (${bankBranch})` : ''}` : '',
      bankAccountNo ? `Account No: ${bankAccountNo}` : '',
      bankIfsc ? `IFSC Code: ${bankIfsc}` : '',
      upiId ? `UPI ID: ${upiId}` : '',
    ].filter(Boolean);
    setBankDetails(lines.join('\n'));
  }, [bankAccountName, bankName, bankBranch, bankAccountNo, bankIfsc, upiId]);

  const [sending, setSending] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const resetToBlank = () => {
    setCurrentQuotationId('');
    setCurrentStatus('DRAFT');
    setLinkedEnquiryId('');
    setSourceBadge('Custom Quotation');
    setReferenceCode('DIRECT');
    setQuotationNumber(
      `HTM-QT-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`,
    );
    setPackageTitle('Luxury Hospitality & Stay Proposal');
    setClientName('');
    setClientEmail('');
    setClientPhone('');
    setSpecialNotes('');
    setStatusMsg(null);
  };

  useEffect(() => {
    if (!initialSource || !initialSource.record) return;
    setViewMode('studio');
    const rec = initialSource.record;
    setStatusMsg(null);

    if (initialSource.kind === 'enquiry') {
      const id = String(rec.id || '');
      const ref = String(rec.referenceCode || id.slice(0, 6));
      const hotelObj = (rec.hotel as Record<string, unknown> | undefined) || undefined;
      const startIso = toInputDate(rec.checkInDate || rec.eventDate);
      const endIso = toInputDate(rec.checkOutDate);
      const nights = computeNights(startIso, endIso);
      const rooms = Number(rec.roomsRequested || 1) || 1;
      const adults = Number(rec.adultsCount || rec.adults || 2) || 2;
      const children = Number(rec.childrenCount || rec.children || 0) || 0;
      const expectedGuests = Number(rec.expectedGuests || rec.guestCount || 0);
      const isWeddingOrEvent =
        String(rec.type) === 'WEDDING' || String(rec.type) === 'BANQUET';

      setLinkedEnquiryId(id);
      setReferenceCode(ref);
      setSourceBadge(`Enquiry · ${ref}`);
      setQuotationNumber(`HTM-QT-${ref.replace(/^TM-/, '')}`);
      setPackageTitle(
        isWeddingOrEvent
          ? `${String(rec.type)} Celebration & Venue Proposal`
          : 'Curated Hotel Stay Proposal',
      );
      setClientName(String(rec.contactName || ''));
      setClientEmail(String(rec.contactEmail || ''));
      setClientPhone(String(rec.contactPhone || ''));
      setDestination(
        String(hotelObj?.city || rec.destinationText || rec.preferredDestination || rec.eventCity || 'Odisha'),
      );
      setCheckInDate(startIso);
      setCheckOutDate(endIso);
      setGuestsSummary(
        expectedGuests > 0
          ? `${expectedGuests} Guests · ${rooms} Rooms`
          : `${adults} Adults${children > 0 ? `, ${children} Children` : ''} · ${rooms} Room${rooms > 1 ? 's' : ''}`,
      );
      setSpecialNotes(String(rec.specialRequirements || rec.specialRequests || rec.message || ''));

      if (hotelObj && hotelObj.name) {
        const baseRate = Number(hotelObj.basePrice || 0) > 0 ? Number(hotelObj.basePrice) : 5500;
        setItems([
          {
            id: `item-${Date.now()}`,
            hotelId: String(hotelObj.id || ''),
            hotelName: String(hotelObj.name),
            roomCategory: isWeddingOrEvent ? 'Venue & Room Block Package' : 'Deluxe Category Room',
            mealPlan: isWeddingOrEvent ? 'Per-Plate Event Menu' : 'CP (Room + Breakfast)',
            roomsOrQty: rooms,
            nightsOrDays: nights,
            unitRate: baseRate,
          },
        ]);
      }
    } else if (initialSource.kind === 'booking') {
      const code = String(rec.bookingCode || rec.id || 'BKG');
      const cust = rec.customer as { user?: { fullName?: string; email?: string; phone?: string } } | undefined;
      const hotelObj = rec.hotel as { id?: string; name?: string; city?: string; basePrice?: number } | undefined;
      const startIso = toInputDate(rec.checkInDate);
      const endIso = toInputDate(rec.checkOutDate);
      const nights = computeNights(startIso, endIso);
      const rooms = Number(rec.roomsCount || 1) || 1;
      const guests = Number(rec.guestsCount || 2) || 2;
      const totalAmt = Number(rec.totalAmount || 0);
      const unitRate =
        totalAmt > 0 ? Math.round(totalAmt / Math.max(1, rooms * nights)) : Number(hotelObj?.basePrice || 5500);

      setLinkedEnquiryId('');
      setReferenceCode(code);
      setSourceBadge(`Booking · ${code}`);
      setQuotationNumber(`HTM-QT-${code.replace(/^TM-/, '')}`);
      setPackageTitle('Booking Tariff & Confirmation Proposal');
      setClientName(String(cust?.user?.fullName || 'Valued Guest'));
      setClientEmail(String(cust?.user?.email || ''));
      setClientPhone(String(cust?.user?.phone || ''));
      setDestination(String(hotelObj?.city || 'Odisha'));
      setCheckInDate(startIso);
      setCheckOutDate(endIso);
      setGuestsSummary(`${guests} Guests · ${rooms} Room${rooms > 1 ? 's' : ''}`);
      setSpecialNotes(`Prepared for Booking Code ${code} (${String(rec.status || 'CONFIRMED')}).`);
      setItems([
        {
          id: `item-${Date.now()}`,
          hotelId: String(hotelObj?.id || ''),
          hotelName: String(hotelObj?.name || 'Partner Property'),
          roomCategory: 'Reserved Room Category',
          mealPlan: 'CP (Room + Breakfast)',
          roomsOrQty: rooms,
          nightsOrDays: nights,
          unitRate,
        },
      ]);
    }
  }, [initialSource]);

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

  useEffect(() => {
    if (!autoGenerateUpiQr || !upiId.trim()) {
      setGeneratedUpiQr('');
      return;
    }
    const upiUri = `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodeURIComponent(
      bankAccountName.trim() || 'Hotel Travel Mitra',
    )}&am=${totals.advanceAmount > 0 ? totals.advanceAmount : ''}&cu=INR&tn=${encodeURIComponent(
      quotationNumber,
    )}`;
    QRCode.toDataURL(upiUri, { width: 240, margin: 1, color: { dark: '#10253A', light: '#FFFFFF' } })
      .then((url) => setGeneratedUpiQr(url))
      .catch(() => setGeneratedUpiQr(''));
  }, [autoGenerateUpiQr, upiId, bankAccountName, totals.advanceAmount, quotationNumber]);

  const handleQrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 360;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setQrCodeDataUrl(canvas.toDataURL('image/png', 0.9));
          setStatusMsg({ type: 'success', text: 'Custom payment QR code uploaded.' });
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveBankDefaults = () => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(
      'tm_quotation_bank_defaults',
      JSON.stringify({
        bankAccountName,
        bankName,
        bankAccountNo,
        bankIfsc,
        bankBranch,
        upiId,
        qrCodeDataUrl,
        autoGenerateUpiQr,
      }),
    );
    setStatusMsg({ type: 'success', text: 'Bank details & QR code saved as default for all future quotations.' });
  };

  const activeQrSrc = qrCodeDataUrl || (autoGenerateUpiQr ? generatedUpiQr : '');

  const highlightsList = useMemo(
    () => highlightsText.split('·').map((s) => s.trim()).filter(Boolean),
    [highlightsText],
  );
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

  const handleAddItineraryDay = () => {
    setItineraryDays((prev) => [
      ...prev,
      {
        id: `day-${Date.now()}`,
        day: `Day ${prev.length + 1}`,
        title: 'Curated Experience / Event',
        details: 'Custom schedule details for guests.',
      },
    ]);
  };

  const handleUpdateItineraryDay = (id: string, patch: Partial<ItineraryDayItem>) => {
    setItineraryDays((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const handleRemoveItineraryDay = (id: string) => {
    setItineraryDays((prev) => (prev.length > 1 ? prev.filter((d) => d.id !== id) : prev));
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const buildQuotationPayload = (statusOverride?: string) => ({
    ...(currentQuotationId ? { id: currentQuotationId } : {}),
    quotationNumber,
    referenceCode,
    enquiryId: linkedEnquiryId || undefined,
    status: statusOverride || currentStatus || 'DRAFT',
    packageTitle,
    validUntil,
    clientName,
    clientEmail,
    clientPhone,
    destination,
    checkInDate,
    checkOutDate,
    guestsSummary,
    specialNotes,
    items: items.map((it) => ({
      hotelId: it.hotelId || undefined,
      hotelName: it.hotelName,
      roomCategory: it.roomCategory,
      mealPlan: it.mealPlan,
      roomsOrQty: it.roomsOrQty,
      nightsOrDays: it.nightsOrDays,
      unitRate: it.unitRate,
      lineTotal: it.roomsOrQty * it.nightsOrDays * it.unitRate,
    })),
    itineraryDays: itineraryDays.map((d) => ({
      day: d.day,
      title: d.title,
      details: d.details,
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
    highlightsText,
    inclusions: inclusionsList,
    exclusions: exclusionsList,
    checkInPolicy,
    cancellationPolicy,
    termsAndConditions,
    paymentNotes,
    bankDetails,
  });

  const handleSaveDraft = async () => {
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await dashboardService.saveQuotation(buildQuotationPayload());
      const savedId = String((res.data as { id?: string } | undefined)?.id || '');
      if (savedId) setCurrentQuotationId(savedId);
      setStatusMsg({
        type: 'success',
        text: res.message || `Quotation ${quotationNumber} & prices saved.`,
      });
      qc.invalidateQueries({ queryKey: ['admin-quotations'] });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save quotation.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSendQuotationEmail = async () => {
    if (!clientEmail.trim()) {
      setStatusMsg({ type: 'error', text: 'Client email address is required to send quotation.' });
      return;
    }
    setSending(true);
    setStatusMsg(null);
    try {
      const payload = buildQuotationPayload('SENT');
      const res = linkedEnquiryId
        ? await dashboardService.sendEnquiryQuotation(linkedEnquiryId, payload)
        : await dashboardService.sendDirectQuotation(payload);
      const savedId = String((res.data as { id?: string; quotation?: { id?: string } } | undefined)?.quotation?.id || (res.data as { id?: string } | undefined)?.id || '');
      if (savedId) setCurrentQuotationId(savedId);
      setCurrentStatus('SENT');
      setStatusMsg({
        type: 'success',
        text: res.message || `Quotation ${quotationNumber} saved & emailed to ${clientEmail}.`,
      });
      qc.invalidateQueries({ queryKey: ['admin-quotations'] });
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

  const handleConfirmCurrentQuotation = async () => {
    if (!clientEmail.trim()) {
      setStatusMsg({ type: 'error', text: 'Client email address is required to send confirmation.' });
      return;
    }
    setSaving(true);
    setStatusMsg(null);
    try {
      let targetId = currentQuotationId;
      if (!targetId) {
        const savedRes = await dashboardService.saveQuotation(buildQuotationPayload('SENT'));
        targetId = String((savedRes.data as { id?: string } | undefined)?.id || '');
        if (targetId) setCurrentQuotationId(targetId);
      } else {
        await dashboardService.saveQuotation(buildQuotationPayload());
      }
      if (!targetId) throw new Error('Could not save quotation before confirmation.');
      const confirmRes = await dashboardService.confirmQuotation(targetId);
      setCurrentStatus('CONFIRMED');
      setStatusMsg({
        type: 'success',
        text: confirmRes.message || `Quotation ${quotationNumber} CONFIRMED & confirmation email sent!`,
      });
      qc.invalidateQueries({ queryKey: ['admin-quotations'] });
      onQuotationSent?.();
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to confirm quotation.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLoadSavedQuotation = (q: Record<string, unknown>, cloneMode = false) => {
    setCurrentQuotationId(cloneMode ? '' : String(q.id || ''));
    setCurrentStatus(cloneMode ? 'DRAFT' : String(q.status || 'DRAFT'));
    setLinkedEnquiryId(cloneMode ? '' : String(q.enquiryId || ''));
    setReferenceCode(String(q.referenceCode || 'DIRECT'));
    setSourceBadge(cloneMode ? `Cloned from ${String(q.quotationNumber)}` : `Saved · ${String(q.status || 'DRAFT')}`);
    setQuotationNumber(
      cloneMode
        ? `HTM-QT-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`
        : String(q.quotationNumber || ''),
    );
    setPackageTitle(String(q.packageTitle || 'Luxury Hospitality & Stay Proposal'));
    setValidUntil(String(q.validUntil || addDaysIso(7)));
    setClientName(String(q.clientName || ''));
    setClientEmail(String(q.clientEmail || ''));
    setClientPhone(String(q.clientPhone || ''));
    setDestination(String(q.destination || ''));
    setCheckInDate(String(q.checkInDate || ''));
    setCheckOutDate(String(q.checkOutDate || ''));
    setGuestsSummary(String(q.guestsSummary || ''));
    setSpecialNotes(String(q.specialNotes || ''));
    setDiscount(Number(q.discount || 0));
    setServiceFee(Number(q.serviceFee || 0));
    setGstPercent(Number(q.gstPercent ?? 12));
    setAdvancePercent(Number(q.advancePercent ?? 30));
    if (q.highlightsText) setHighlightsText(String(q.highlightsText));
    if (q.inclusionsText) setInclusionsText(String(q.inclusionsText));
    if (q.exclusionsText) setExclusionsText(String(q.exclusionsText));
    if (q.checkInPolicy) setCheckInPolicy(String(q.checkInPolicy));
    if (q.cancellationPolicy) setCancellationPolicy(String(q.cancellationPolicy));
    if (q.termsAndConditions) setTermsAndConditions(String(q.termsAndConditions));
    if (q.paymentNotes) setPaymentNotes(String(q.paymentNotes));
    if (q.bankDetails) setBankDetails(String(q.bankDetails));
    try {
      const parsedItems = JSON.parse(String(q.itemsJson || '[]'));
      if (Array.isArray(parsedItems) && parsedItems.length > 0) {
        setItems(
          parsedItems.map((it: Record<string, unknown>, idx: number) => ({
            id: `loaded-${idx}-${Date.now()}`,
            hotelId: String(it.hotelId || ''),
            hotelName: String(it.hotelName || ''),
            roomCategory: String(it.roomCategory || ''),
            mealPlan: String(it.mealPlan || 'CP (Room + Breakfast)'),
            roomsOrQty: Number(it.roomsOrQty || 1),
            nightsOrDays: Number(it.nightsOrDays || 1),
            unitRate: Number(it.unitRate || 0),
          })),
        );
      }
    } catch {
      // keep existing items
    }
    try {
      const parsedDays = JSON.parse(String(q.itineraryJson || '[]'));
      if (Array.isArray(parsedDays) && parsedDays.length > 0) {
        setItineraryDays(
          parsedDays.map((d: Record<string, unknown>, idx: number) => ({
            id: `day-loaded-${idx}-${Date.now()}`,
            day: String(d.day || `Day ${idx + 1}`),
            title: String(d.title || ''),
            details: String(d.details || ''),
          })),
        );
      }
    } catch {
      // keep existing itinerary
    }
    setViewMode('studio');
    setStatusMsg({
      type: 'success',
      text: cloneMode
        ? `Cloned ${String(q.quotationNumber)} as a new draft quotation.`
        : `Loaded quotation ${String(q.quotationNumber)} into Studio.`,
    });
  };

  const handleSaveRowPreset = async (item: QuotationLineItem) => {
    try {
      const res = await dashboardService.saveQuotationPreset({
        hotelId: item.hotelId || undefined,
        hotelName: item.hotelName,
        roomCategory: item.roomCategory,
        mealPlan: item.mealPlan,
        unitRate: item.unitRate,
      });
      setStatusMsg({ type: 'success', text: res.message || `Saved rate ₹${formatInr(item.unitRate)} for reuse.` });
      qc.invalidateQueries({ queryKey: ['admin-quotations'] });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save price preset.',
      });
    }
  };

  const filteredSavedQuotations = useMemo(() => {
    const sourceList = showRecycleBin ? trashedQuotations : savedQuotations;
    const filtered = sourceList.filter((q) => {
      if (!showRecycleBin && ledgerFilter !== 'ALL' && String(q.status) !== ledgerFilter) return false;
      if (categoryFilter !== 'ALL') {
        const title = String(q.packageTitle || '').toLowerCase();
        if (categoryFilter === 'WEDDING' && !title.includes('wedding') && !title.includes('banquet')) return false;
        if (categoryFilter === 'STAY' && (title.includes('wedding') || title.includes('banquet'))) return false;
      }
      if (ledgerSearch.trim()) {
        const s = ledgerSearch.trim().toLowerCase();
        const hay = `${q.quotationNumber || ''} ${q.clientName || ''} ${q.clientPhone || ''} ${q.clientEmail || ''} ${q.destination || ''}`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === 'OLDEST') {
        return new Date(String(a.createdAt || 0)).getTime() - new Date(String(b.createdAt || 0)).getTime();
      }
      if (sortOrder === 'HIGH_VALUE') {
        return Number(b.grandTotal || 0) - Number(a.grandTotal || 0);
      }
      if (sortOrder === 'LOW_VALUE') {
        return Number(a.grandTotal || 0) - Number(b.grandTotal || 0);
      }
      return new Date(String(b.updatedAt || b.createdAt || 0)).getTime() - new Date(String(a.updatedAt || a.createdAt || 0)).getTime();
    });
  }, [savedQuotations, trashedQuotations, showRecycleBin, ledgerFilter, categoryFilter, sortOrder, ledgerSearch]);

  const handleExportCsv = () => {
    const headers = ['Quotation No', 'Reference', 'Status', 'Client Name', 'Phone', 'Email', 'Destination', 'Check-In', 'Check-Out', 'Grand Total'];
    const rows = filteredSavedQuotations.map((q) => [
      String(q.quotationNumber || ''),
      String(q.referenceCode || ''),
      String(q.status || ''),
      String(q.clientName || ''),
      String(q.clientPhone || ''),
      String(q.clientEmail || ''),
      String(q.destination || ''),
      String(q.checkInDate || ''),
      String(q.checkOutDate || ''),
      String(q.grandTotal || 0),
    ]);
    const csvContent = [headers, ...rows]
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hotel-travel-mitra-quotations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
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

      {/* ================= MANAGE QUOTATIONS (LIST VIEW) ================= */}
      {viewMode === 'list' && (
        <div className="print:hidden space-y-5">
          {/* Top Title & + New Quotation Button */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#10253A]">
                Manage Quotations
              </h2>
              <p className="text-xs text-[#667085]">
                Track every stay, wedding &amp; corporate quotation, clone saved prices, and send confirmations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                resetToBlank();
                setViewMode('studio');
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#C2410C]"
            >
              <Plus className="h-4 w-4" /> New Quotation
            </button>
          </div>

          {statusMsg && (
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
                statusMsg.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* 4 Pastel KPI Stat Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#DBEAFE] bg-[#EFF4FF] px-5 py-4 shadow-sm">
              <p className="text-3xl font-extrabold tabular-nums text-[#1D4ED8]">
                {quotationStats.total}
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#1E40AF]">
                Total Quotes
              </p>
            </div>
            <div className="rounded-2xl border border-[#FDE68A] bg-[#FEF9EC] px-5 py-4 shadow-sm">
              <p className="text-3xl font-extrabold tabular-nums text-[#B45309]">
                {quotationStats.draft + quotationStats.sent}
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#92400E]">
                Draft / Sent
              </p>
            </div>
            <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] px-5 py-4 shadow-sm">
              <p className="text-3xl font-extrabold tabular-nums text-[#059669]">
                {quotationStats.confirmed + quotationStats.completed}
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#065F46]">
                Confirmed ({quotationStats.conversionRate}%)
              </p>
            </div>
            <div className="rounded-2xl border border-[#FED7AA] bg-[#FFF4ED] px-5 py-4 shadow-sm">
              <p className="truncate text-2xl sm:text-3xl font-extrabold tabular-nums text-[#EA580C]">
                ₹{formatInr(quotationStats.confirmedValue)}
              </p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-[#9A3412]">
                Confirmed Revenue
              </p>
            </div>
          </div>

          {/* Search, Filters & Status Pills Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                value={ledgerSearch}
                onChange={(e) => setLedgerSearch(e.target.value)}
                placeholder="Search by Guest Name, Phone, Email, Destination, or Quotation ID (HTM-QT-...)..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] pl-10 pr-4 py-2.5 text-xs text-[#10253A] outline-none focus:border-[#EA580C] focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#10253A]"
              >
                <option value="ALL">All Categories</option>
                <option value="STAY">Hotel Stays</option>
                <option value="WEDDING">Weddings &amp; Events</option>
              </select>

              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#10253A]"
              >
                <option value="NEWEST">Newest First</option>
                <option value="OLDEST">Oldest First</option>
                <option value="HIGH_VALUE">Highest Value</option>
                <option value="LOW_VALUE">Lowest Value</option>
              </select>

              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#10253A] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1C3854]"
              >
                <Download className="h-3.5 w-3.5" /> Export CSV
              </button>

              <button
                type="button"
                onClick={() => setShowRecycleBin((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider transition ${
                  showRecycleBin
                    ? 'bg-slate-800 text-white'
                    : 'bg-[#E11D48] text-white hover:bg-[#BE123C]'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {showRecycleBin ? 'Back to Active' : `Recycle Bin (${quotationStats.trashed})`}
              </button>
            </div>

            {!showRecycleBin && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {[
                  { id: 'ALL', label: 'All Quotations', count: quotationStats.total },
                  { id: 'DRAFT', label: 'Draft', count: quotationStats.draft },
                  { id: 'SENT', label: 'Sent', count: quotationStats.sent },
                  { id: 'CONFIRMED', label: 'Confirmed', count: quotationStats.confirmed },
                  { id: 'COMPLETED', label: 'Completed', count: quotationStats.completed },
                  { id: 'CANCELLED', label: 'Cancelled', count: quotationStats.cancelled },
                ].map((tabItem) => {
                  const active = ledgerFilter === tabItem.id;
                  return (
                    <button
                      key={tabItem.id}
                      type="button"
                      onClick={() => setLedgerFilter(tabItem.id)}
                      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'border-[#10253A] bg-[#10253A] text-white'
                          : 'border-slate-200 bg-white text-[#475467] hover:bg-slate-50'
                      }`}
                    >
                      <span>{tabItem.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                          active ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#10253A]'
                        }`}
                      >
                        {tabItem.count}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quotation Cards List */}
          {filteredSavedQuotations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center space-y-2">
              <p className="text-sm font-bold text-[#10253A]">
                {showRecycleBin ? 'Recycle Bin is empty' : 'No quotations found'}
              </p>
              <p className="text-xs text-[#667085]">
                {showRecycleBin
                  ? 'Deleted quotations appear here so you can restore them anytime.'
                  : 'Click "+ New Quotation" above or "Create Quotation" from Enquiry CRM / Bookings.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {filteredSavedQuotations.map((q) => {
                const qid = String(q.id);
                const st = String(q.status || 'DRAFT');
                const isWedding = String(q.packageTitle || '').toLowerCase().includes('wedding');
                let firstHotel = String(q.destination || 'Odisha');
                try {
                  const arr = JSON.parse(String(q.itemsJson || '[]'));
                  if (Array.isArray(arr) && arr[0]?.hotelName) firstHotel = String(arr[0].hotelName);
                } catch {
                  // ignore
                }
                const createdStr = q.createdAt
                  ? new Date(String(q.createdAt)).toLocaleDateString('en-IN', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })
                  : '';

                return (
                  <div
                    key={qid}
                    className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm transition hover:border-[#C6A15B]/60"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      {/* Left Card Info */}
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-extrabold text-[#10253A]">
                            {String(q.quotationNumber)}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EFF4FF] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#1D4ED8]">
                            <Building2 className="h-3 w-3" />
                            {isWedding ? 'Wedding & Event' : 'Hotel Stay'}
                          </span>
                          {q.createdByName ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#344054]">
                              {String(q.createdByName)}
                            </span>
                          ) : null}
                          {createdStr && (
                            <span className="text-[11px] text-[#667085]">{createdStr}</span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {!showRecycleBin ? (
                            <select
                              value={st}
                              disabled={busyRowId === qid}
                              onChange={async (e) => {
                                const nextSt = e.target.value;
                                setBusyRowId(qid);
                                try {
                                  const res = await dashboardService.updateQuotationStatus(qid, nextSt);
                                  setStatusMsg({ type: 'success', text: res.message || 'Status updated.' });
                                  qc.invalidateQueries({ queryKey: ['admin-quotations'] });
                                } catch (err) {
                                  setStatusMsg({ type: 'error', text: (err as Error).message });
                                } finally {
                                  setBusyRowId(null);
                                }
                              }}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold uppercase outline-none ${
                                st === 'CONFIRMED' || st === 'COMPLETED'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                                  : st === 'SENT'
                                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                                  : st === 'CANCELLED'
                                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                                  : 'border-slate-200 bg-slate-50 text-slate-700'
                              }`}
                            >
                              <option value="DRAFT">DRAFT</option>
                              <option value="SENT">SENT</option>
                              <option value="CONFIRMED">CONFIRMED</option>
                              <option value="COMPLETED">COMPLETED</option>
                              <option value="CANCELLED">CANCELLED</option>
                            </select>
                          ) : (
                            <span className="rounded-lg bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-800">
                              TRASHED
                            </span>
                          )}

                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#475467]">
                            <MapPin className="h-3 w-3 text-[#B85C32]" />
                            {String(q.destination || 'India')} · Ref: {String(q.referenceCode || 'DIRECT')}
                          </span>
                        </div>

                        <div className="text-sm text-[#10253A]">
                          <span className="font-bold">{String(q.clientName || 'Guest')}</span>
                          {q.clientPhone ? (
                            <span className="text-xs text-[#475467]"> — {String(q.clientPhone)}</span>
                          ) : null}
                          {q.clientEmail ? (
                            <span className="text-xs text-[#667085]"> · {String(q.clientEmail)}</span>
                          ) : null}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          {Boolean(q.checkInDate || q.checkOutDate) && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#FED7AA] bg-[#FFF4ED] px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309]">
                              <CalendarDays className="h-3 w-3" />
                              {String(q.checkInDate || 'TBD')} {q.checkOutDate ? `→ ${String(q.checkOutDate)}` : ''}
                            </span>
                          )}
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#DBEAFE] bg-[#EFF4FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                            <Building2 className="h-3 w-3" /> {firstHotel}
                          </span>
                          {q.guestsSummary ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#344054]">
                              <Users className="h-3 w-3" /> {String(q.guestsSummary)}
                            </span>
                          ) : null}
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800">
                            ₹{formatInr(Number(q.grandTotal || 0))}
                          </span>
                        </div>
                      </div>

                      {/* Right Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {!showRecycleBin ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleLoadSavedQuotation(q, false)}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold uppercase text-[#10253A] hover:bg-slate-50"
                            >
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLoadSavedQuotation(q, true)}
                              className="inline-flex items-center gap-1 rounded-xl border border-purple-200 bg-purple-50/60 px-3 py-2 text-[11px] font-bold uppercase text-purple-700 hover:bg-purple-100"
                            >
                              <Copy className="h-3.5 w-3.5" /> Clone
                            </button>
                            <button
                              type="button"
                              onClick={() => handleLoadSavedQuotation(q, false)}
                              className="inline-flex items-center gap-1 rounded-xl border border-blue-200 bg-blue-50/60 px-3 py-2 text-[11px] font-bold uppercase text-blue-700 hover:bg-blue-100"
                            >
                              <Eye className="h-3.5 w-3.5" /> Preview
                            </button>
                            <button
                              type="button"
                              disabled={busyRowId === qid}
                              onClick={async () => {
                                setBusyRowId(qid);
                                try {
                                  const res = await dashboardService.sendSavedQuotation(qid);
                                  setStatusMsg({ type: 'success', text: res.message || 'Quotation emailed.' });
                                  qc.invalidateQueries({ queryKey: ['admin-quotations'] });
                                } catch (err) {
                                  setStatusMsg({ type: 'error', text: (err as Error).message });
                                } finally {
                                  setBusyRowId(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#D97706] px-3 py-2 text-[11px] font-bold uppercase text-white shadow-sm hover:bg-[#B45309] disabled:opacity-50"
                            >
                              <Send className="h-3.5 w-3.5" /> Send
                            </button>
                            {st !== 'CONFIRMED' && (
                              <button
                                type="button"
                                disabled={busyRowId === qid}
                                onClick={async () => {
                                  setBusyRowId(qid);
                                  try {
                                    const res = await dashboardService.confirmQuotation(qid);
                                    setStatusMsg({ type: 'success', text: res.message || 'Confirmed!' });
                                    qc.invalidateQueries({ queryKey: ['admin-quotations'] });
                                    onQuotationSent?.();
                                  } catch (err) {
                                    setStatusMsg({ type: 'error', text: (err as Error).message });
                                  } finally {
                                    setBusyRowId(null);
                                  }
                                }}
                                className="inline-flex items-center gap-1 rounded-xl bg-[#059669] px-3 py-2 text-[11px] font-bold uppercase text-white shadow-sm hover:bg-[#047857] disabled:opacity-50"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Confirm
                              </button>
                            )}
                            <button
                              type="button"
                              disabled={busyRowId === qid}
                              onClick={async () => {
                                setBusyRowId(qid);
                                try {
                                  const res = await dashboardService.deleteQuotation(qid);
                                  setStatusMsg({ type: 'success', text: res.message || 'Moved to Recycle Bin.' });
                                  if (currentQuotationId === qid) resetToBlank();
                                  qc.invalidateQueries({ queryKey: ['admin-quotations'] });
                                } catch (err) {
                                  setStatusMsg({ type: 'error', text: (err as Error).message });
                                } finally {
                                  setBusyRowId(null);
                                }
                              }}
                              className="inline-flex items-center justify-center rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-50"
                              title="Move to Recycle Bin"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              disabled={busyRowId === qid}
                              onClick={async () => {
                                setBusyRowId(qid);
                                try {
                                  const res = await dashboardService.restoreQuotation(qid);
                                  setStatusMsg({ type: 'success', text: res.message || 'Restored.' });
                                  qc.invalidateQueries({ queryKey: ['admin-quotations'] });
                                } catch (err) {
                                  setStatusMsg({ type: 'error', text: (err as Error).message });
                                } finally {
                                  setBusyRowId(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-[11px] font-bold uppercase text-white hover:bg-emerald-700"
                            >
                              <RotateCcw className="h-3.5 w-3.5" /> Restore
                            </button>
                            <button
                              type="button"
                              disabled={busyRowId === qid}
                              onClick={async () => {
                                if (!window.confirm(`Permanently delete ${String(q.quotationNumber)}?`)) return;
                                setBusyRowId(qid);
                                try {
                                  const res = await dashboardService.permanentDeleteQuotation(qid);
                                  setStatusMsg({ type: 'success', text: res.message || 'Permanently deleted.' });
                                  qc.invalidateQueries({ queryKey: ['admin-quotations'] });
                                } catch (err) {
                                  setStatusMsg({ type: 'error', text: (err as Error).message });
                                } finally {
                                  setBusyRowId(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-[11px] font-bold uppercase text-white hover:bg-rose-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete Forever
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================= 2-PAGE STUDIO VIEW ================= */}
      {viewMode === 'studio' && (
        <>
          {/* Top Action Header */}
          <div className="print:hidden flex flex-col gap-3 rounded-2xl border border-[#10253A]/10 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-[#F8F6F2] px-2.5 py-1 text-[11px] font-bold text-[#10253A] hover:bg-[#10253A] hover:text-white transition"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Manage Quotations
                </button>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#B85C32]">
                  <Sparkles className="h-3.5 w-3.5" />
                  2-Page Luxury Studio
                </span>
                <span className="rounded-full bg-[#10253A]/8 px-2.5 py-0.5 text-[11px] font-bold text-[#10253A]">
                  {sourceBadge}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                    currentStatus === 'CONFIRMED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : currentStatus === 'SENT'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {currentStatus}
                </span>
              </div>
              <h2 className="mt-1.5 text-xl font-bold text-[#10253A]">
                Quotation Editor &amp; Live 2-Page A4 Proposal
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={resetToBlank}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#475467] hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" /> New Blank
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#087E83]/30 bg-[#087E83]/10 px-3.5 py-2 text-xs font-semibold text-[#087E83] hover:bg-[#087E83] hover:text-white disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : 'Save Draft & Prices'}
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#10253A]/20 bg-[#F8F6F2] px-3.5 py-2 text-xs font-semibold text-[#10253A] transition hover:bg-[#10253A] hover:text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                Print / PDF
              </button>
              <button
                type="button"
                onClick={handleSendQuotationEmail}
                disabled={sending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#B85C32] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#9E4A25] disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" />
                {sending ? 'Sending...' : 'Send Quote Email'}
              </button>
              <button
                type="button"
                onClick={handleConfirmCurrentQuotation}
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Confirm &amp; Email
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

      {/* Split Screen: Compact Tabbed Left Controls | Rich 2-Page A4 Preview Right */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12">
        {/* LEFT PANEL: COMPACT TABBED CONTROLS */}
        <div className="print:hidden xl:col-span-5 xl:sticky xl:top-4 rounded-2xl border border-[#10253A]/10 bg-white shadow-sm overflow-hidden">
          {/* Builder Section Switcher */}
          <div className="grid grid-cols-2 gap-1 border-b border-slate-200 bg-[#FBF9F5] p-2 sm:grid-cols-4">
            {[
              { id: 'client' as BuilderSectionTab, label: 'Client & Stay', icon: FileText },
              { id: 'hotels' as BuilderSectionTab, label: 'Hotels & Price', icon: Building2 },
              { id: 'itinerary' as BuilderSectionTab, label: 'Schedule', icon: CalendarDays },
              { id: 'policies' as BuilderSectionTab, label: 'Page 2 & Bank', icon: ShieldCheck },
            ].map((t) => {
              const Icon = t.icon;
              const active = editorTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEditorTab(t.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-[11px] font-bold transition ${
                    active
                      ? 'bg-[#10253A] text-white shadow-sm'
                      : 'text-[#475467] hover:bg-white hover:text-[#10253A]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-4 space-y-4">
            {/* TAB 1: CLIENT & STAY */}
            {editorTab === 'client' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-[#667085]">Proposal Title</label>
                  <input
                    value={packageTitle}
                    onChange={(e) => setPackageTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                  />
                </div>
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
                    rows={3}
                    value={specialNotes}
                    onChange={(e) => setSpecialNotes(e.target.value)}
                    placeholder="Early check-in, sea-facing rooms, Jain meals, mandap setup..."
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                  />
                </div>
              </div>
            )}

            {/* TAB 2: HOTELS, VENUES & PRICING */}
            {editorTab === 'hotels' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#10253A]">Hotels, Venues & Plans</span>
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#10253A] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1C3854]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Row
                  </button>
                </div>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {items.map((item, index) => (
                    <div key={item.id} className="rounded-xl border border-slate-200 bg-[#FBF9F5] p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#B85C32]">
                          Line #{index + 1}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveRowPreset(item)}
                            className="inline-flex items-center gap-1 rounded bg-[#087E83]/10 px-2 py-0.5 text-[10px] font-semibold text-[#087E83] hover:bg-[#087E83] hover:text-white"
                            title="Save this hotel & rate for future reuse"
                          >
                            <BookmarkPlus className="h-3 w-3" /> Save Price
                          </button>
                          {items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-rose-600 hover:text-rose-700"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      {savedPresets.length > 0 && (
                        <select
                          value=""
                          onChange={(e) => {
                            const p = savedPresets.find((x) => String(x.id) === e.target.value);
                            if (p) {
                              handleUpdateItem(item.id, {
                                hotelId: String(p.hotelId || ''),
                                hotelName: String(p.hotelName || ''),
                                roomCategory: String(p.roomCategory || ''),
                                mealPlan: String(p.mealPlan || 'CP (Room + Breakfast)'),
                                unitRate: Number(p.unitRate || 0),
                              });
                            }
                          }}
                          className="w-full rounded-lg border border-[#087E83]/30 bg-emerald-50/40 px-2.5 py-1.5 text-xs font-medium text-[#10253A]"
                        >
                          <option value="">★ Reuse Saved Price ({savedPresets.length} saved)</option>
                          {savedPresets.map((p) => (
                            <option key={String(p.id)} value={String(p.id)}>
                              {String(p.hotelName)} · {String(p.roomCategory)} · {String(p.mealPlan)} — ₹{formatInr(Number(p.unitRate || 0))}
                            </option>
                          ))}
                        </select>
                      )}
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
                        <option value="">-- Quick-pick listed hotel --</option>
                        {hotels.map((h) => (
                          <option key={String(h.id)} value={String(h.id)}>
                            {String(h.name)} ({String(h.city || 'India')})
                          </option>
                        ))}
                      </select>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
                              onChange={(e) =>
                                handleUpdateItem(item.id, { roomsOrQty: Math.max(1, Number(e.target.value || 1)) })
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-[#10253A]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-[#667085]">Nights</label>
                            <input
                              type="number"
                              min={1}
                              value={item.nightsOrDays}
                              onChange={(e) =>
                                handleUpdateItem(item.id, { nightsOrDays: Math.max(1, Number(e.target.value || 1)) })
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-[#10253A]"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] text-[#667085]">Rate (₹)</label>
                            <input
                              type="number"
                              min={0}
                              value={item.unitRate}
                              onChange={(e) =>
                                handleUpdateItem(item.id, { unitRate: Math.max(0, Number(e.target.value || 0)) })
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs text-[#10253A]"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-t border-slate-200 pt-3 sm:grid-cols-4">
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
                      onChange={(e) =>
                        setAdvancePercent(Math.max(0, Math.min(100, Number(e.target.value || 0))))
                      }
                      className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-[#10253A]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: DAY-WISE SCHEDULE & HIGHLIGHTS */}
            {editorTab === 'itinerary' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#10253A]">Day-by-Day / Event Schedule</span>
                  <button
                    type="button"
                    onClick={handleAddItineraryDay}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#10253A] px-2.5 py-1.5 text-[11px] font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Day
                  </button>
                </div>
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {itineraryDays.map((day) => (
                    <div key={day.id} className="rounded-xl border border-slate-200 bg-[#FBF9F5] p-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          value={day.day}
                          onChange={(e) => handleUpdateItineraryDay(day.id, { day: e.target.value })}
                          className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-[#B85C32]"
                        />
                        <input
                          value={day.title}
                          onChange={(e) => handleUpdateItineraryDay(day.id, { title: e.target.value })}
                          placeholder="Schedule Title"
                          className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#10253A]"
                        />
                        {itineraryDays.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveItineraryDay(day.id)}
                            className="text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        value={day.details}
                        onChange={(e) => handleUpdateItineraryDay(day.id, { details: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#475467]"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#667085]">
                    Page 2 Highlights Badges (separated by · )
                  </label>
                  <input
                    value={highlightsText}
                    onChange={(e) => setHighlightsText(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                  />
                </div>
              </div>
            )}

            {/* TAB 4: PAGE 2 POLICIES & BANK */}
            {editorTab === 'policies' && (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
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
                    Check-In, Check-Out & Child Policy
                  </label>
                  <textarea
                    rows={2}
                    value={checkInPolicy}
                    onChange={(e) => setCheckInPolicy(e.target.value)}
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
                    rows={3}
                    value={termsAndConditions}
                    onChange={(e) => setTermsAndConditions(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#667085]">
                    Payment & Confirmation Note
                  </label>
                  <textarea
                    rows={2}
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-[#10253A]"
                  />
                </div>
                {/* Structured Bank Account & UPI QR Code */}
                <div className="rounded-xl border border-[#087E83]/30 bg-[#FBF9F5] p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10253A]">
                      <Landmark className="h-3.5 w-3.5 text-[#087E83]" />
                      Official Bank &amp; UPI QR Setup
                    </span>
                    <button
                      type="button"
                      onClick={handleSaveBankDefaults}
                      className="rounded-lg bg-[#087E83] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[#066569]"
                    >
                      Save as Default
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      value={bankAccountName}
                      onChange={(e) => setBankAccountName(e.target.value)}
                      placeholder="Account Holder Name"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                    />
                    <input
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      placeholder="Bank Name (e.g. SBI / HDFC)"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                    />
                    <input
                      value={bankAccountNo}
                      onChange={(e) => setBankAccountNo(e.target.value)}
                      placeholder="Account Number"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                    />
                    <input
                      value={bankIfsc}
                      onChange={(e) => setBankIfsc(e.target.value.toUpperCase())}
                      placeholder="IFSC Code (e.g. SBIN0001234)"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                    />
                    <input
                      value={bankBranch}
                      onChange={(e) => setBankBranch(e.target.value)}
                      placeholder="Branch / City"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                    />
                    <input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="UPI ID (e.g. 8926256472@ybl)"
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-[#10253A]"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#344054] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoGenerateUpiQr}
                        onChange={(e) => setAutoGenerateUpiQr(e.target.checked)}
                        className="accent-[#087E83]"
                      />
                      Auto-generate UPI QR for Advance
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#10253A]/20 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#10253A] hover:bg-slate-50">
                        <UploadCloud className="h-3.5 w-3.5 text-[#B85C32]" />
                        Upload Custom QR
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleQrFileUpload}
                          className="hidden"
                        />
                      </label>
                      {qrCodeDataUrl && (
                        <button
                          type="button"
                          onClick={() => setQrCodeDataUrl('')}
                          className="text-[11px] font-semibold text-rose-600 hover:underline"
                        >
                          Clear QR
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANEL: LIVE 2-PAGE LUXURY A4 PROPOSAL PREVIEW */}
        <div id="tm-quotation-print-area" className="space-y-6 xl:col-span-7">
          {/* ================= PAGE 1 ================= */}
          <div className="tm-quote-page-1 overflow-hidden rounded-2xl border border-[#10253A]/15 bg-white shadow-lg">
            {/* Editorial Luxury Letterhead Header */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#10253A] via-[#C6A15B] to-[#087E83]" />
            <div className="bg-[#FCFBF8] px-6 py-5 border-b border-[#E6DFD1]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1.5">
                  <TravelMitraLogo compact />
                  <p className="text-[11px] font-medium text-[#475467]">
                    +91 89262 56472 · +91 83390 15475 · hoteltravelmitra@gmail.com
                  </p>
                </div>
                <div className="sm:text-right space-y-1">
                  <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#10253A] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#C6A15B]">
                    Official Quotation · Page 1 of 2
                  </span>
                  <p className="font-serif text-xl font-bold tracking-tight text-[#10253A]">
                    {quotationNumber}
                  </p>
                  <div className="flex flex-wrap sm:justify-end gap-x-3 gap-y-0.5 text-[11px] text-[#667085]">
                    <span>Ref: <strong className="text-[#10253A]">{referenceCode}</strong></span>
                    <span>Valid Till: <strong className="text-[#B85C32]">{validUntil || '7 Days'}</strong></span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#10253A] px-6 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em]">
              <span className="text-[#C6A15B]">{packageTitle}</span>
              <span className="text-slate-300">Verified Hospitality Desk · www.hoteltravelmitra.com</span>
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
                    Itinerary & Party Overview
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
                  Selected Hotels, Rooms, Venues & Meal Plans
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
                          <tr key={item.id}>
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

              {/* Day-by-Day / Event Schedule Highlights */}
              <div>
                <h4 className="mb-2 border-b border-slate-200 pb-1 text-xs font-bold uppercase tracking-wider text-[#10253A]">
                  Curated Stay & Event Schedule
                </h4>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {itineraryDays.map((d) => (
                    <div key={d.id} className="rounded-xl border border-slate-200 bg-[#FBF9F5] p-3">
                      <span className="inline-block rounded bg-[#10253A] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C6A15B]">
                        {d.day}
                      </span>
                      <p className="mt-1.5 text-xs font-bold text-[#10253A]">{d.title}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#475467]">{d.details}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes + Financial Summary */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="sm:col-span-6 space-y-2.5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#10253A]">
                      Special Guest Requirements
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#475467]">
                      {specialNotes || 'Priority check-in coordination, room proximity & personalized concierge assistance.'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#087E83]">
                      Payment Schedule Milestones
                    </p>
                    <p className="mt-1 text-[11px] text-[#344054]">
                      • <strong>{advancePercent}% Advance (₹{formatInr(totals.advanceAmount)}):</strong> Required to lock rooms/venue.
                    </p>
                    <p className="text-[11px] text-[#344054]">
                      • <strong>Balance (₹{formatInr(totals.balanceAmount)}):</strong> Payable 7 days prior or at check-in.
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
              <span className="font-semibold text-[#10253A]">Page 1 of 2 · Continued on Page 2 →</span>
            </div>
          </div>

          {/* ================= PAGE 2 ================= */}
          <div className="tm-quote-page-2 overflow-hidden rounded-2xl border border-[#10253A]/15 bg-white shadow-lg">
            <div className="h-1 w-full bg-gradient-to-r from-[#10253A] via-[#C6A15B] to-[#087E83]" />
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FCFBF8] px-6 py-3.5 border-b border-[#E6DFD1]">
              <div className="flex items-center gap-3">
                <TravelMitraLogo compact />
                <div className="hidden sm:block border-l border-[#E6DFD1] pl-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#B85C32]">
                    Continuation Sheet
                  </p>
                  <p className="text-xs font-bold text-[#10253A]">{quotationNumber}</p>
                </div>
              </div>
              <span className="inline-flex items-center whitespace-nowrap rounded-full bg-[#10253A] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#C6A15B]">
                Page 2 of 2 · Inclusions & Terms
              </span>
            </div>

            <div className="p-6 space-y-4">
              {/* Highlights Pills */}
              {highlightsList.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {highlightsList.map((hl, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1 rounded-full border border-[#C6A15B]/40 bg-[#FBF9F5] px-3 py-1 text-[11px] font-semibold text-[#10253A]"
                    >
                      <Sparkles className="h-3 w-3 text-[#C6A15B]" /> {hl}
                    </span>
                  ))}
                </div>
              )}

              {/* Inclusions & Exclusions */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#087E83]">
                    ✓ Package Inclusions
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-[#344054]">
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
                  <ul className="mt-2 space-y-1.5 text-xs text-[#344054]">
                    {exclusionsList.map((exc, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-0.5 font-bold text-rose-600">•</span>
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Check-In & Child Policy */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#10253A]">
                  Check-In, Check-Out & Child Policy
                </h4>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#475467]">
                  {checkInPolicy}
                </p>
              </div>

              {/* Cancellation Policy */}
              <div className="rounded-xl border border-[#C6A15B]/35 bg-[#FBF9F5] p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#10253A]">
                  Cancellation & Refund Policy
                </h4>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#475467]">
                  {cancellationPolicy}
                </p>
              </div>

              {/* Terms & Conditions */}
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#10253A]">
                  Terms & Conditions
                </h4>
                <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#475467]">
                  {termsAndConditions}
                </p>
              </div>

              {/* Bank / Payment Details, QR Code & Signatory */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#10253A]/15 bg-[#F8F6F2] p-4 sm:grid-cols-12">
                <div className="sm:col-span-6 space-y-2">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#10253A]">
                    <Landmark className="h-3.5 w-3.5 text-[#087E83]" />
                    Official Payment &amp; Bank Details
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-white p-3 text-[11px] space-y-1 text-[#344054]">
                    <div><span className="text-[#667085]">A/C Holder:</span> <strong>{bankAccountName || 'Hotel Travel Mitra'}</strong></div>
                    {bankName && <div><span className="text-[#667085]">Bank:</span> <strong>{bankName}</strong>{bankBranch ? ` · ${bankBranch}` : ''}</div>}
                    {bankAccountNo && <div><span className="text-[#667085]">Account No:</span> <strong className="font-mono">{bankAccountNo}</strong></div>}
                    {bankIfsc && <div><span className="text-[#667085]">IFSC Code:</span> <strong className="font-mono">{bankIfsc}</strong></div>}
                    {upiId && <div><span className="text-[#667085]">UPI ID:</span> <strong className="text-[#087E83]">{upiId}</strong></div>}
                  </div>
                  <div className="flex items-start gap-1.5 pt-1 text-[11px] text-[#475467]">
                    <CreditCard className="h-3.5 w-3.5 shrink-0 text-[#B85C32] mt-0.5" />
                    <span>{paymentNotes}</span>
                  </div>
                </div>

                {activeQrSrc && (
                  <div className="sm:col-span-3 flex flex-col items-center justify-center rounded-lg border border-[#C6A15B]/40 bg-white p-2.5 text-center">
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-[#10253A]">
                      <QrCode className="h-3 w-3 text-[#B85C32]" /> Scan &amp; Pay UPI
                    </span>
                    <img
                      src={activeQrSrc}
                      alt="UPI Payment QR Code"
                      className="mt-1.5 h-24 w-24 object-contain rounded"
                    />
                    <span className="mt-1 text-[10px] font-bold text-[#B85C32]">
                      Advance: ₹{formatInr(totals.advanceAmount)}
                    </span>
                    <span className="text-[9px] text-[#667085]">GPay · PhonePe · Paytm</span>
                  </div>
                )}

                <div className={`${activeQrSrc ? 'sm:col-span-3' : 'sm:col-span-6'} flex flex-col justify-between border-t border-slate-200 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0`}>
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
                    Guest Acceptance Signature &amp; Date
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
        </>
      )}
    </div>
  );
}
