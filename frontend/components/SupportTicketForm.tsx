'use client';

import { useEffect, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, CheckCircle2, Headphones, Loader2, Mail, Send } from 'lucide-react';
import { dashboardService } from '@/services/catalog.service';
import { cn } from '@/lib/utils';

const USER_CATEGORIES = [
  'Booking & Reservation Help',
  'Cancellation & Refund Query',
  'Payment or Invoice Issue',
  'Wedding & Event Enquiry',
  'Account & Login Help',
  'Feedback / Complaint',
  'General Question',
];

const PARTNER_CATEGORIES = [
  'Property Onboarding & Approval',
  'Room Inventory & Pricing Update',
  'Photos, Videos & Listing Edits',
  'Payouts & Commission Settlement',
  'GST, PAN & Compliance Verification',
  'Booking Confirmation / Guest Issue',
  'Technical / Partner Portal Support',
  'Featured Listing & Promotions',
];

const PRIORITIES = [
  { value: 'LOW', label: 'Low' },
  { value: 'NORMAL', label: 'Normal' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' },
];

export function SupportTicketForm({
  desk,
  defaults,
  partnerHotels,
  onSubmitted,
}: {
  desk: 'USER' | 'PARTNER';
  defaults?: {
    contactName?: string;
    contactEmail?: string;
    contactPhone?: string;
    businessName?: string;
  };
  partnerHotels?: Array<{ id: string; name: string }>;
  onSubmitted?: (ref: string) => void;
}) {
  const isPartner = desk === 'PARTNER';
  const categories = isPartner ? PARTNER_CATEGORIES : USER_CATEGORIES;
  const qc = useQueryClient();

  const [contactName, setContactName] = useState(defaults?.contactName || '');
  const [contactEmail, setContactEmail] = useState(defaults?.contactEmail || '');
  const [contactPhone, setContactPhone] = useState(defaults?.contactPhone || '');
  const [businessName, setBusinessName] = useState(defaults?.businessName || '');
  const [hotelId, setHotelId] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [priority, setPriority] = useState(isPartner ? 'HIGH' : 'NORMAL');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [submittedTicket, setSubmittedTicket] = useState<{ ref: string; message: string; email: string } | null>(null);

  useEffect(() => {
    if (defaults?.contactName && !contactName) setContactName(defaults.contactName);
    if (defaults?.contactEmail && !contactEmail) setContactEmail(defaults.contactEmail);
    if (defaults?.contactPhone && !contactPhone) setContactPhone(defaults.contactPhone);
    if (defaults?.businessName && !businessName) setBusinessName(defaults.businessName);
  }, [defaults?.contactName, defaults?.contactEmail, defaults?.contactPhone, defaults?.businessName]);

  const submitMut = useMutation({
    mutationFn: () => {
      const selectedHotel = partnerHotels?.find((h) => h.id === hotelId);
      if (isPartner) {
        return dashboardService.createPartnerSupportTicket({
          contactName: contactName.trim(),
          contactEmail: contactEmail.trim(),
          contactPhone: contactPhone.trim(),
          businessName: businessName.trim() || undefined,
          hotelId: hotelId || undefined,
          hotelName: selectedHotel?.name || undefined,
          category,
          priority,
          subject: subject.trim(),
          message: message.trim(),
        });
      }
      return dashboardService.createUserSupportTicket({
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim(),
        category,
        priority,
        subject: subject.trim(),
        message: message.trim(),
      });
    },
    onSuccess: (res) => {
      const ref = res?.data?.referenceCode || 'TM-SUP';
      setSubmittedTicket({
        ref,
        message: res?.message || 'Support request submitted.',
        email: contactEmail.trim(),
      });
      setSubject('');
      setMessage('');
      setErrMsg(null);
      qc.invalidateQueries({ queryKey: ['my-support-tickets'] });
      qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
      onSubmitted?.(ref);
    },
    onError: (err) => setErrMsg((err as Error)?.message || 'Could not submit your support request.'),
  });

  if (submittedTicket) {
    return (
      <div className={cn(
        'rounded-2xl border p-6 sm:p-8 text-center space-y-4',
        isPartner ? 'bg-[#F0FAF9] border-[#087E83]/30' : 'bg-emerald-50/70 border-emerald-200',
      )}>
        <div className={cn(
          'h-14 w-14 rounded-full mx-auto flex items-center justify-center',
          isPartner ? 'bg-[#087E83]/15 text-[#087E83]' : 'bg-emerald-100 text-emerald-700',
        )}>
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <div className="space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-muted">
            {isPartner ? 'Partner Support Ticket Created' : 'Customer Support Ticket Created'}
          </p>
          <p className="font-mono text-2xl font-bold text-[#142C3E]">{submittedTicket.ref}</p>
        </div>
        <p className="text-sm text-charcoal max-w-lg mx-auto">{submittedTicket.message}</p>
        <div className="inline-flex items-center gap-2 rounded-full bg-white border border-ivory-deep px-4 py-1.5 text-xs font-semibold text-[#142C3E]">
          <Mail className="h-3.5 w-3.5 text-gold-dark" />
          Auto-response sent to <strong>{submittedTicket.email}</strong>
        </div>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setSubmittedTicket(null)}
            className="rounded-lg bg-[#142C3E] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!contactName.trim() || !contactEmail.trim() || !contactPhone.trim() || !subject.trim() || !message.trim()) {
          setErrMsg('Please fill in all required fields before submitting.');
          return;
        }
        setErrMsg(null);
        submitMut.mutate();
      }}
      className="space-y-4"
    >
      <div className={cn(
        'rounded-xl border px-4 py-3 flex items-start gap-3 text-xs',
        isPartner ? 'bg-[#F0FAF9] border-[#087E83]/25 text-[#142C3E]' : 'bg-[#FAF8F4] border-ivory-deep text-charcoal',
      )}>
        {isPartner ? (
          <Building2 className="h-4 w-4 text-[#087E83] shrink-0 mt-0.5" />
        ) : (
          <Headphones className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
        )}
        <div>
          <p className="font-bold text-[#142C3E]">
            {isPartner ? 'Dedicated Partner & Business Owner Support Desk' : 'Guest & Customer Concierge Support Desk'}
          </p>
          <p className="text-muted mt-0.5">
            {isPartner
              ? 'Priority SLA (4 business hours). Your full ticket is emailed to our partner team and an auto-confirmation is sent to your email.'
              : 'Response within 24 hours. Your message is sent directly to our concierge email and a confirmation copy is emailed to you.'}
          </p>
        </div>
      </div>

      {errMsg && (
        <p className="rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-800">
          {errMsg}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
            {isPartner ? 'Owner / Contact Name *' : 'Full Name *'}
          </label>
          <input
            type="text"
            required
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            placeholder={isPartner ? 'Authorized representative name' : 'Your full name'}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="input-luxury"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
            Email Address (for confirmation &amp; reply) *
          </label>
          <input
            type="email"
            required
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder={isPartner ? 'partner@yourhotel.com' : 'you@example.com'}
            className="input-luxury"
          />
        </div>
        {isPartner && (
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
              Business / Property Name
            </label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Royal Palm Resort"
              className="input-luxury"
            />
          </div>
        )}
      </div>

      {isPartner && partnerHotels && partnerHotels.length > 0 && (
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
            Related Property (Optional)
          </label>
          <select value={hotelId} onChange={(e) => setHotelId(e.target.value)} className="input-luxury">
            <option value="">General Partner Account</option>
            {partnerHotels.map((h) => (
              <option key={h.id} value={h.id}>{h.name}</option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
            Support Category *
          </label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-luxury">
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
            Priority
          </label>
          <select value={priority} onChange={(e) => setPriority(e.target.value)} className="input-luxury">
            {PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
          Subject *
        </label>
        <input
          type="text"
          required
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={isPartner ? 'e.g. GST verification update for Puri resort' : 'e.g. Help modifying check-in date for booking'}
          className="input-luxury"
        />
      </div>

      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-muted block mb-1">
          Detailed Message *
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Please describe your question or issue clearly so our team can assist you faster..."
          className="input-luxury h-auto py-3"
        />
      </div>

      <button
        type="submit"
        disabled={submitMut.isPending}
        className={cn(
          'w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition-all disabled:opacity-60',
          isPartner ? 'bg-[#087E83] hover:bg-[#06666A]' : 'bg-[#142C3E] hover:bg-[#1E3F58]',
        )}
      >
        {submitMut.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {submitMut.isPending
          ? 'Sending Ticket & Confirmation Email...'
          : isPartner
            ? 'Send to Partner Support Desk'
            : 'Send to Guest Support Desk'}
      </button>
    </form>
  );
}
