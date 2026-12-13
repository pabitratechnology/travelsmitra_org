'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Inbox,
  Loader2,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { dashboardService } from '@/services/catalog.service';
import { cn, formatInr } from '@/lib/utils';

type PanelTab = 'profile' | 'bookings' | 'enquiries' | 'properties';

const ROLE_OPTIONS = [
  'CUSTOMER',
  'HOTEL_PARTNER',
  'WEDDING_VENDOR',
  'SALES_EXECUTIVE',
  'OPERATIONS_MANAGER',
  'ADMIN',
  'SUPER_ADMIN',
];

function formatDate(val: unknown) {
  if (!val) return '—';
  const d = new Date(String(val));
  return Number.isNaN(d.getTime())
    ? String(val)
    : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function AdminUserEditDrawer({
  user,
  onClose,
  onSaved,
  onEditHotel,
}: {
  user: Record<string, unknown> | null;
  onClose: () => void;
  onSaved?: (msg: string) => void;
  onEditHotel?: (hotelId: string) => void;
}) {
  const qc = useQueryClient();
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<PanelTab>('bookings');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('CUSTOMER');
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const userId = user ? String(user.id) : null;

  const { data: detailRes, isLoading: loadingDetail } = useQuery({
    queryKey: ['admin-user-detail', userId],
    queryFn: () => dashboardService.getAdminUserDetail(userId!),
    enabled: Boolean(userId),
  });

  const detail = detailRes?.data as
    | {
        id?: string;
        fullName?: string;
        email?: string;
        phone?: string | null;
        avatarUrl?: string | null;
        role?: string;
        isEmailVerified?: boolean;
        isActive?: boolean;
        lastLoginAt?: string | null;
        createdAt?: string;
        bookings?: Array<Record<string, unknown>>;
        enquiries?: Array<Record<string, unknown>>;
        partner?: {
          id?: string;
          businessName?: string;
          businessType?: string;
          businessEmail?: string;
          mobileNumber?: string;
          businessAddress?: string;
          city?: string;
          state?: string;
          pinCode?: string;
          country?: string;
          gstNumber?: string | null;
          panNumber?: string | null;
          documentUrl?: string | null;
          website?: string | null;
          commissionRate?: number;
          approvalStatus?: string;
          approvalNotes?: string | null;
          approvedAt?: string | null;
          declaredTerms?: boolean;
          createdAt?: string;
          hotels?: Array<Record<string, unknown>>;
        } | null;
        vendor?: {
          id?: string;
          businessName?: string;
          category?: string;
          baseCity?: string;
          approvalStatus?: string;
        } | null;
        summary?: {
          totalBookings?: number;
          confirmedBookings?: number;
          totalEnquiries?: number;
          totalSpend?: number;
        };
      }
    | undefined;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!user) return;
    setTab('bookings');
    setFullName(String(user.fullName || ''));
    setPhone(String(user.phone || ''));
    setRole(String(user.role || 'CUSTOMER'));
    setIsEmailVerified(Boolean(user.isEmailVerified));
    setIsActive(user.isActive !== false);
    setErrMsg(null);
    setFeedback(null);
  }, [user]);

  useEffect(() => {
    if (!detail) return;
    setFullName(String(detail.fullName || ''));
    setPhone(String(detail.phone || ''));
    setRole(String(detail.role || 'CUSTOMER'));
    setIsEmailVerified(Boolean(detail.isEmailVerified));
    setIsActive(detail.isActive !== false);
  }, [detail]);

  useEffect(() => {
    if (!user) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [user, onClose]);

  const updateMut = useMutation({
    mutationFn: () =>
      dashboardService.updateAdminUser(userId!, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        role,
        isEmailVerified,
        isActive,
      }),
    onSuccess: (res) => {
      const msg = res?.message || `User "${fullName}" updated successfully.`;
      setFeedback(msg);
      setErrMsg(null);
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      qc.invalidateQueries({ queryKey: ['admin-user-detail', userId] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      qc.invalidateQueries({ queryKey: ['admin-audit-logs'] });
      onSaved?.(msg);
    },
    onError: (err) => setErrMsg((err as Error)?.message || 'Failed to update user.'),
  });

  if (!mounted) return null;

  const bookings = detail?.bookings || [];
  const enquiries = detail?.enquiries || [];
  const partnerHotels = detail?.partner?.hotels || [];
  const summary = detail?.summary;

  return createPortal(
    <AnimatePresence>
      {user && (
        <div className="fixed inset-0 z-[100] !m-0 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl border-l border-ivory-deep flex flex-col"
          >
            {/* Header */}
            <div className="bg-forest-dark text-white px-6 py-5 border-b border-gold/30 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  {(() => {
                    const img = detail?.avatarUrl || (user.avatarUrl ? String(user.avatarUrl) : null);
                    const displayName = detail?.partner?.businessName || detail?.fullName || String(user.fullName || 'TM');
                    const isBiz = Boolean(detail?.partner || detail?.vendor || String(detail?.role || user.role) === 'HOTEL_PARTNER' || String(detail?.role || user.role) === 'WEDDING_VENDOR');
                    const initials = displayName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase() || '').join('') || 'TM';
                    return img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img}
                        alt={displayName}
                        className={cn(
                          'h-14 w-14 object-cover border-2 border-amber-300/70 bg-white/10 shrink-0 shadow-md',
                          isBiz ? 'rounded-2xl' : 'rounded-full',
                        )}
                      />
                    ) : (
                      <div
                        className={cn(
                          'h-14 w-14 flex items-center justify-center text-base font-bold bg-white/15 text-amber-300 border-2 border-amber-300/50 shrink-0',
                          isBiz ? 'rounded-2xl' : 'rounded-full',
                        )}
                      >
                        {initials}
                      </div>
                    );
                  })()}
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" /> User 360° Panel
                    </p>
                    <h2 className="font-serif text-2xl font-bold text-white mt-0.5 truncate">
                      {detail?.fullName || String(user.fullName || 'User')}
                    </h2>
                    <p className="text-xs text-ivory/85 mt-0.5 inline-flex items-center gap-1.5 truncate">
                      <Mail className="h-3 w-3 text-amber-300 shrink-0" />
                      {detail?.email || String(user.email || '')}
                    </p>
                    {(detail?.partner?.businessName || detail?.vendor?.businessName) && (
                      <p className="text-[11px] text-amber-200 font-semibold mt-0.5 inline-flex items-center gap-1 truncate">
                        <Building2 className="h-3 w-3 shrink-0" />
                        {detail?.partner?.businessName || detail?.vendor?.businessName}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close drawer"
                  className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white shrink-0"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Quick KPI Counters */}
              <div className="grid grid-cols-3 gap-2.5 text-xs">
                <div className="rounded-lg bg-white/10 border border-white/15 px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wider text-ivory/75">Bookings</span>
                  <span className="font-serif text-lg font-bold text-white">
                    {summary?.totalBookings ?? '—'}
                  </span>
                </div>
                <div className="rounded-lg bg-white/10 border border-white/15 px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wider text-ivory/75">Enquiries</span>
                  <span className="font-serif text-lg font-bold text-white">
                    {summary?.totalEnquiries ?? '—'}
                  </span>
                </div>
                <div className="rounded-lg bg-white/10 border border-white/15 px-3 py-2">
                  <span className="block text-[10px] uppercase tracking-wider text-ivory/75">Total Spend</span>
                  <span className="font-serif text-lg font-bold text-amber-300">
                    {summary ? formatInr(summary.totalSpend) : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-ivory border-b border-ivory-deep px-5 flex gap-1.5 pt-2 overflow-x-auto no-scrollbar">
              {[
                { id: 'bookings' as PanelTab, label: `Bookings (${bookings.length})`, icon: CalendarCheck },
                { id: 'enquiries' as PanelTab, label: `Enquiries (${enquiries.length})`, icon: Inbox },
                ...(detail?.partner
                  ? [{ id: 'properties' as PanelTab, label: `Business & Properties (${partnerHotels.length})`, icon: Building2 }]
                  : []),
                { id: 'profile' as PanelTab, label: 'Profile & Edit', icon: User },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTab(t.id);
                      setFeedback(null);
                      setErrMsg(null);
                    }}
                    className={cn(
                      'inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors',
                      tab === t.id
                        ? 'border-gold text-forest bg-white rounded-t-md'
                        : 'border-transparent text-muted hover:text-forest',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-[#FAF8F4]">
              {loadingDetail && (
                <div className="py-12 flex flex-col items-center gap-2 text-muted text-xs">
                  <Loader2 className="h-6 w-6 animate-spin text-forest" />
                  Loading full user records...
                </div>
              )}

              {/* TAB: BOOKINGS */}
              {!loadingDetail && tab === 'bookings' && (
                <div className="space-y-3">
                  {bookings.length === 0 ? (
                    <div className="bg-white border border-ivory-deep rounded-xl p-10 text-center">
                      <CalendarCheck className="h-9 w-9 text-muted mx-auto mb-2" />
                      <p className="font-serif text-xl font-bold text-forest">No bookings yet</p>
                      <p className="text-xs text-muted mt-1">
                        Confirmed or active reservations for this user will appear here automatically.
                      </p>
                    </div>
                  ) : (
                    bookings.map((b) => {
                      const hotel = b.hotel as { name?: string; city?: string; slug?: string } | null;
                      const room = b.roomType as { name?: string } | null;
                      const comm = b.commission as { commissionAmount?: number; settlementStatus?: string } | null;
                      return (
                        <div
                          key={String(b.id)}
                          className="bg-white border border-ivory-deep rounded-xl p-5 space-y-3 hover:border-gold transition-colors"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <span className="font-mono text-xs font-bold text-gold-dark">
                                {String(b.bookingCode)}
                              </span>
                              <h3 className="font-serif text-lg font-bold text-forest mt-0.5">
                                {hotel?.slug ? (
                                  <Link href={`/hotels/${hotel.slug}`} className="hover:text-gold-dark inline-flex items-center gap-1">
                                    {hotel.name} <ExternalLink className="h-3.5 w-3.5" />
                                  </Link>
                                ) : (
                                  hotel?.name || 'Hotel Booking'
                                )}
                              </h3>
                              <p className="text-xs text-muted">
                                {hotel?.city || ''} {room?.name ? `· ${room.name}` : ''}
                              </p>
                            </div>
                            <span className="badge-gold">{String(b.status)}</span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-ivory-deep text-xs">
                            <span className="inline-flex items-center gap-1.5 text-charcoal font-medium">
                              <Calendar className="h-3.5 w-3.5 text-gold-dark" />
                              {formatDate(b.checkIn)} → {formatDate(b.checkOut)}
                            </span>
                            <div className="text-right">
                              <span className="font-serif text-lg font-bold text-forest">
                                {formatInr(b.totalAmount as number)}
                              </span>
                              {comm && (
                                <span className="block text-[10px] text-emerald-700 font-semibold">
                                  Commission: {formatInr(comm.commissionAmount)} ({comm.settlementStatus})
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* TAB: ENQUIRIES */}
              {!loadingDetail && tab === 'enquiries' && (
                <div className="space-y-3">
                  {enquiries.length === 0 ? (
                    <div className="bg-white border border-ivory-deep rounded-xl p-10 text-center">
                      <Inbox className="h-9 w-9 text-muted mx-auto mb-2" />
                      <p className="font-serif text-xl font-bold text-forest">No enquiries submitted</p>
                      <p className="text-xs text-muted mt-1">
                        Any hotel, wedding, or banquet enquiry linked to this user’s email or phone appears here.
                      </p>
                    </div>
                  ) : (
                    enquiries.map((e) => {
                      const hotel = e.hotel as { name?: string; city?: string } | null;
                      const venue = e.weddingVenue as { name?: string; city?: string } | null;
                      return (
                        <div
                          key={String(e.id)}
                          className="bg-white border border-ivory-deep rounded-xl p-4 space-y-2"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-bold text-forest">
                                  {String(e.referenceCode)}
                                </span>
                                <span className="rounded bg-ivory border border-ivory-deep px-1.5 py-0.5 text-[10px] font-bold text-charcoal">
                                  {String(e.type)}
                                </span>
                              </div>
                              <p className="font-semibold text-sm text-forest mt-1">
                                {hotel?.name || venue?.name || String(e.destinationText || 'Enquiry')}
                              </p>
                            </div>
                            <span className="badge-gold">{String(e.leadStatus)}</span>
                          </div>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                            {Boolean(e.destinationText) && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-gold-dark" />
                                {String(e.destinationText)}
                              </span>
                            )}
                            <span>Submitted: {formatDate(e.createdAt)}</span>
                            {Boolean(e.checkInDate) && (
                              <span>
                                Dates: {formatDate(e.checkInDate)} → {formatDate(e.checkOutDate)}
                              </span>
                            )}
                          </div>
                          {Boolean(e.specialRequests) && (
                            <p className="text-xs text-charcoal bg-ivory/70 rounded-lg px-3 py-2 border border-ivory-deep/70">
                              {String(e.specialRequests)}
                            </p>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* TAB: PARTNER BUSINESS PROFILE & PROPERTIES */}
              {!loadingDetail && tab === 'properties' && detail?.partner && (
                <div className="space-y-4">
                  {/* KPI Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="bg-white border border-ivory-deep rounded-xl p-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">Approval Status</span>
                      <span className="badge-gold mt-1 inline-block">{detail.partner.approvalStatus}</span>
                    </div>
                    <div className="bg-white border border-ivory-deep rounded-xl p-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">Commission Rate</span>
                      <span className="font-serif text-lg font-bold text-forest">{detail.partner.commissionRate ?? 12}%</span>
                    </div>
                    <div className="bg-white border border-ivory-deep rounded-xl p-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">Email Verified</span>
                      <span className={cn('text-xs font-bold mt-1 inline-block', detail.isEmailVerified ? 'text-emerald-700' : 'text-amber-700')}>
                        {detail.isEmailVerified ? 'Verified ✓' : 'Pending'}
                      </span>
                    </div>
                    <div className="bg-white border border-ivory-deep rounded-xl p-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted block">Member Since</span>
                      <span className="text-xs font-bold text-forest mt-1 inline-block">{formatDate(detail.partner.createdAt || detail.createdAt)}</span>
                    </div>
                  </div>

                  {/* Registered Business Information */}
                  <div className="bg-white border border-ivory-deep rounded-xl p-4 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gold-dark border-b border-ivory-deep pb-2">
                      Registered Business Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-muted block text-[10px] uppercase">Owner / Authorized Representative</span>
                        <span className="font-semibold text-forest">{detail.fullName || '—'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">Verified Business Email</span>
                        <span className="font-semibold text-charcoal break-all">{detail.partner.businessEmail || detail.email || '—'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">Business / Property Name</span>
                        <span className="font-semibold text-forest">{detail.partner.businessName || '—'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">Business Type</span>
                        <span className="font-semibold text-charcoal">{detail.partner.businessType || '—'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">Mobile Number</span>
                        <span className="font-semibold text-charcoal">{detail.partner.mobileNumber || detail.phone || '—'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">Website</span>
                        {detail.partner.website ? (
                          <a
                            href={detail.partner.website.startsWith('http') ? detail.partner.website : `https://${detail.partner.website}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-teal-700 hover:underline inline-flex items-center gap-1 break-all"
                          >
                            {detail.partner.website} <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          <span className="text-muted">Not provided</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Registered Business Address */}
                  <div className="bg-white border border-ivory-deep rounded-xl p-4 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gold-dark border-b border-ivory-deep pb-2">
                      Registered Business Address
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="sm:col-span-2">
                        <span className="text-muted block text-[10px] uppercase">Street Address</span>
                        <span className="font-semibold text-charcoal">{detail.partner.businessAddress || '—'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">City</span>
                        <span className="font-semibold text-charcoal">{detail.partner.city || '—'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">State</span>
                        <span className="font-semibold text-charcoal">{detail.partner.state || '—'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">PIN Code</span>
                        <span className="font-semibold text-charcoal font-mono">{detail.partner.pinCode || '—'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">Country</span>
                        <span className="font-semibold text-charcoal">{detail.partner.country || 'India'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Tax & Compliance Documents */}
                  <div className="bg-white border border-ivory-deep rounded-xl p-4 space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gold-dark border-b border-ivory-deep pb-2">
                      Tax &amp; Compliance Documents
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-muted block text-[10px] uppercase">GST Number</span>
                        <span className="font-semibold text-charcoal font-mono">{detail.partner.gstNumber || 'Not provided'}</span>
                      </div>
                      <div>
                        <span className="text-muted block text-[10px] uppercase">PAN Number</span>
                        <span className="font-semibold text-charcoal font-mono">{detail.partner.panNumber || 'Not provided'}</span>
                      </div>
                      {detail.partner.documentUrl && (
                        <div className="sm:col-span-2">
                          <span className="text-muted block text-[10px] uppercase">Uploaded Verification Document</span>
                          <a
                            href={detail.partner.documentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-teal-700 hover:underline inline-flex items-center gap-1"
                          >
                            View Document <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                      <div className="sm:col-span-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] font-semibold text-emerald-900 flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        {detail.partner.declaredTerms !== false
                          ? 'Business declaration accepted during onboarding.'
                          : 'Business declaration pending.'}
                      </div>
                    </div>
                  </div>

                  {/* Linked Properties */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted px-1">
                      Linked Properties ({partnerHotels.length})
                    </h3>
                  </div>

                  {partnerHotels.length === 0 ? (
                    <p className="text-xs text-muted text-center py-6">No properties listed yet.</p>
                  ) : (
                    partnerHotels.map((h) => {
                      const imgs = (h.images as Array<{ url?: string; altText?: string }> | undefined) || [];
                      const cover = imgs[0]?.url;
                      const counts = (h._count as {
                        roomTypes?: number;
                        images?: number;
                        documents?: number;
                        reviews?: number;
                        enquiries?: number;
                        bookings?: number;
                      } | undefined) || {};
                      const hStatus = String(h.approvalStatus || 'PENDING_APPROVAL');
                      const fullAddress = [h.address, h.locality, h.city, h.district, h.state, h.pinCode]
                        .filter(Boolean)
                        .map(String)
                        .join(', ');
                      return (
                        <div
                          key={String(h.id)}
                          className="bg-white border border-ivory-deep rounded-xl p-4 space-y-3 hover:border-gold/60 transition-colors shadow-sm"
                        >
                          {/* Top Row */}
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 min-w-0">
                              {cover ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={cover}
                                  alt={String(h.name)}
                                  className="h-16 w-22 rounded-lg object-cover border border-ivory-deep shrink-0"
                                />
                              ) : (
                                <div className="h-16 w-22 rounded-lg bg-ivory border border-ivory-deep flex items-center justify-center text-muted shrink-0">
                                  <Building2 className="h-5 w-5" />
                                </div>
                              )}
                              <div className="min-w-0 space-y-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <p className="font-serif font-bold text-base text-forest leading-tight">
                                    {String(h.name)}
                                  </p>
                                  <span
                                    className={cn(
                                      'inline-block rounded-full px-2 py-0.5 text-[9px] font-bold uppercase border',
                                      hStatus === 'APPROVED'
                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                        : hStatus === 'SUSPENDED'
                                          ? 'bg-red-50 text-red-700 border-red-200'
                                          : 'bg-amber-50 text-amber-800 border-amber-200',
                                    )}
                                  >
                                    {hStatus.replace(/_/g, ' ')}
                                  </span>
                                  {Boolean(h.isFeatured) && (
                                    <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[9px] font-bold text-amber-900">
                                      ★ Featured
                                    </span>
                                  )}
                                  {Boolean(h.isDraft) && (
                                    <span className="rounded-full bg-slate-100 border border-slate-300 px-2 py-0.5 text-[9px] font-bold text-slate-700">
                                      Draft (Step {String(h.onboardingStep ?? 1)}/10)
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-charcoal font-medium">
                                  {String(h.category || 'Hotel').replace(/_/g, ' ')} · {Number(h.starRating || 0)}★
                                  {h.hasWeddingFacilities ? ' · Wedding Ready' : ''}
                                  {h.hasBanquetFacilities ? ' · Banquet Hall' : ''}
                                </p>
                                {Boolean(h.tagline) && (
                                  <p className="text-[11px] text-muted italic truncate">{String(h.tagline)}</p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Address */}
                          {fullAddress && (
                            <p className="text-[11px] text-muted flex items-start gap-1.5 bg-[#FAF8F4] rounded-lg px-3 py-2 border border-ivory-deep/70">
                              <MapPin className="h-3.5 w-3.5 text-gold-dark shrink-0 mt-0.5" />
                              <span>{fullAddress}</span>
                            </p>
                          )}

                          {/* Gallery Preview Strip */}
                          {imgs.length > 1 && (
                            <div className="flex items-center gap-2 overflow-x-auto pb-1">
                              {imgs.map((img, i) => (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  key={`${String(h.id)}-img-${i}`}
                                  src={img.url}
                                  alt={img.altText || String(h.name)}
                                  className="h-11 w-16 rounded-md object-cover border border-ivory-deep shrink-0"
                                />
                              ))}
                              {(counts.images ?? 0) > imgs.length && (
                                <span className="text-[10px] font-bold text-muted px-2 shrink-0">
                                  +{(counts.images ?? 0) - imgs.length} more
                                </span>
                              )}
                            </div>
                          )}

                          {/* Specs Grid */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                            <div className="rounded-lg bg-ivory/70 border border-ivory-deep/60 px-2.5 py-1.5">
                              <span className="text-[9px] uppercase text-muted block">Starting Tariff</span>
                              <span className="font-bold text-forest">{h.startingPrice ? formatInr(h.startingPrice as number) : 'On Request'}</span>
                            </div>
                            <div className="rounded-lg bg-ivory/70 border border-ivory-deep/60 px-2.5 py-1.5">
                              <span className="text-[9px] uppercase text-muted block">Rooms / Floors</span>
                              <span className="font-bold text-charcoal">
                                {String(h.totalRooms ?? counts.roomTypes ?? 0)} rooms · {String(h.totalFloors ?? '—')} fl.
                              </span>
                            </div>
                            <div className="rounded-lg bg-ivory/70 border border-ivory-deep/60 px-2.5 py-1.5">
                              <span className="text-[9px] uppercase text-muted block">Check-in / Out</span>
                              <span className="font-bold text-charcoal">
                                {String(h.checkInTime || '12:00')} / {String(h.checkOutTime || '11:00')}
                              </span>
                            </div>
                            <div className="rounded-lg bg-ivory/70 border border-ivory-deep/60 px-2.5 py-1.5">
                              <span className="text-[9px] uppercase text-muted block">GST / Capacity</span>
                              <span className="font-bold text-charcoal">
                                {String(h.gstRate ?? 12)}% · {String(h.totalCapacity ?? '—')} pax
                              </span>
                            </div>
                          </div>

                          {/* Activity & Content Counts */}
                          <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                            <span className="rounded bg-[#142C3E]/5 border border-[#142C3E]/15 px-2 py-0.5 text-[#142C3E]">
                              {counts.roomTypes ?? 0} Room Categories
                            </span>
                            <span className="rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-blue-800">
                              {counts.images ?? 0} Photos
                            </span>
                            <span className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-800">
                              {counts.documents ?? 0} Docs
                            </span>
                            <span className="rounded bg-purple-50 border border-purple-200 px-2 py-0.5 text-purple-800">
                              {counts.reviews ?? 0} Reviews
                            </span>
                            <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-800">
                              {counts.enquiries ?? 0} Enquiries · {counts.bookings ?? 0} Bookings
                            </span>
                          </div>

                          {/* Actions */}
                          <div className="pt-2 border-t border-ivory-deep/70 flex flex-wrap items-center justify-between gap-2">
                            <Link
                              href={`/hotels/${String(h.slug)}`}
                              target="_blank"
                              className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center gap-1"
                            >
                              View Live Page <ExternalLink className="h-3 w-3" />
                            </Link>
                            {onEditHotel && (
                              <button
                                type="button"
                                onClick={() => onEditHotel(String(h.id))}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-forest hover:bg-forest-light px-3.5 py-1.5 text-xs font-bold text-white"
                              >
                                <Building2 className="h-3.5 w-3.5 text-amber-300" />
                                Open Full Property Editor →
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* TAB: PROFILE & EDIT */}
              {tab === 'profile' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateMut.mutate();
                  }}
                  className="space-y-5"
                >
                  {feedback && (
                    <p className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 w-full">
                      <CheckCircle2 className="h-4 w-4 shrink-0" /> {feedback}
                    </p>
                  )}
                  {errMsg && (
                    <p className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                      {errMsg}
                    </p>
                  )}

                  <div className="bg-white border border-ivory-deep rounded-xl p-5 space-y-4">
                    <div className="grid grid-cols-2 gap-3 text-xs bg-[#FAF8F4] rounded-lg p-3 border border-ivory-deep/70">
                      <div>
                        <span className="text-muted block">Joined On</span>
                        <strong className="text-forest">{formatDate(detail?.createdAt || user.createdAt)}</strong>
                      </div>
                      <div>
                        <span className="text-muted block">Last Login</span>
                        <strong className="text-forest">{detail?.lastLoginAt ? formatDate(detail.lastLoginAt) : '—'}</strong>
                      </div>
                    </div>

                    <div>
                      <label className="label-luxury">Full Name</label>
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="input-luxury h-10 text-sm"
                      />
                    </div>

                    <div>
                      <label className="label-luxury">Email Address (Read-only)</label>
                      <input
                        disabled
                        value={detail?.email || String(user.email || '')}
                        className="input-luxury h-10 text-sm bg-ivory/70 text-muted cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="label-luxury">Mobile / Phone Number</label>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 ..."
                        className="input-luxury h-10 text-sm"
                      />
                    </div>

                    <div>
                      <label className="label-luxury flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" /> Account Role
                      </label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="input-luxury h-10 text-xs font-semibold"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r.replace(/_/g, ' ')}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="pt-2 border-t border-ivory-deep space-y-3">
                      <label className="flex items-center justify-between gap-3 rounded-lg bg-[#FAF8F4] border border-ivory-deep p-3 cursor-pointer">
                        <div>
                          <p className="text-xs font-bold text-forest">Email Verified</p>
                          <p className="text-[11px] text-muted">Mark user email as verified for login &amp; OTP</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={isEmailVerified}
                          onChange={(e) => setIsEmailVerified(e.target.checked)}
                          className="accent-forest h-4 w-4"
                        />
                      </label>

                      <label className="flex items-center justify-between gap-3 rounded-lg bg-[#FAF8F4] border border-ivory-deep p-3 cursor-pointer">
                        <div>
                          <p className="text-xs font-bold text-forest">Account Active</p>
                          <p className="text-[11px] text-muted">Disable to temporarily block sign-in access</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={(e) => setIsActive(e.target.checked)}
                          className="accent-forest h-4 w-4"
                        />
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-outline h-10 px-5 text-xs uppercase tracking-wider"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={updateMut.isPending}
                      className="btn-gold h-10 px-6 text-xs uppercase tracking-wider disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      {updateMut.isPending ? 'Saving...' : 'Save User Changes'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
