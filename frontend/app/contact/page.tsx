'use client';

import { useState } from 'react';
import { Building2, Clock, Headphones, Mail, MapPin } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { SupportTicketForm } from '@/components/SupportTicketForm';
import { cn } from '@/lib/utils';

export default function ContactPage() {
  const [desk, setDesk] = useState<'USER' | 'PARTNER'>('USER');
  const isPartner = desk === 'PARTNER';

  return (
    <div className="container-luxury py-14 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <SectionHeading
            eyebrow={isPartner ? 'Partner Support Desk' : 'Guest Concierge Desk'}
            title={
              isPartner
                ? 'Dedicated support for hotel & venue partners.'
                : 'Speak with our hospitality specialists.'
            }
            description={
              isPartner
                ? 'Separate priority channel for hotel owners, resorts, banquet halls, and wedding partners — covering onboarding, room inventory, payouts, GST verification, and listing updates.'
                : 'Whether you are booking a family getaway in Puri, a corporate summit in Bhubaneswar, or a multi-day destination wedding, our guest concierge desk is here to help.'
            }
          />

          {/* Desk Selector Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => setDesk('USER')}
              className={cn(
                'text-left rounded-xl border p-4 transition-all',
                !isPartner
                  ? 'bg-[#142C3E] text-white border-[#142C3E] shadow-md ring-2 ring-gold/40'
                  : 'bg-white text-charcoal border-ivory-deep hover:border-gold',
              )}
            >
              <Headphones className={cn('h-5 w-5 mb-2', !isPartner ? 'text-amber-300' : 'text-gold-dark')} />
              <p className={cn('text-sm font-bold', !isPartner ? 'text-white' : 'text-forest')}>
                Guest / User Support
              </p>
              <p className={cn('text-[11px] mt-0.5', !isPartner ? 'text-ivory/80' : 'text-muted')}>
                Bookings, stays, weddings &amp; refunds
              </p>
            </button>

            <button
              type="button"
              onClick={() => setDesk('PARTNER')}
              className={cn(
                'text-left rounded-xl border p-4 transition-all',
                isPartner
                  ? 'bg-[#087E83] text-white border-[#087E83] shadow-md ring-2 ring-[#087E83]/30'
                  : 'bg-white text-charcoal border-ivory-deep hover:border-[#087E83]/60',
              )}
            >
              <Building2 className={cn('h-5 w-5 mb-2', isPartner ? 'text-amber-200' : 'text-[#087E83]')} />
              <p className={cn('text-sm font-bold', isPartner ? 'text-white' : 'text-forest')}>
                Partner Support
              </p>
              <p className={cn('text-[11px] mt-0.5', isPartner ? 'text-white/85' : 'text-muted')}>
                Hotel owners, listings &amp; payouts
              </p>
            </button>
          </div>

          <div className="space-y-4 pt-2 border-t border-ivory-deep">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-forest">Odisha Headquarters</p>
                <p className="text-sm text-muted">Bhubaneswar &amp; Puri, Odisha, India</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-forest">
                  {isPartner ? 'Partner Desk Email' : 'Guest Reservations Email'}
                </p>
                <p className="text-sm text-muted">
                  {isPartner ? 'partners@hoteltravelmitra.com' : 'concierge@hoteltravelmitra.com'}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-forest">Response SLA</p>
                <p className="text-sm text-muted">
                  {isPartner
                    ? 'Priority Partner Desk — within 4 business hours'
                    : 'Monday – Sunday, 9:00 AM – 8:30 PM IST (within 24 hours)'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-gold/40 rounded-2xl shadow-luxury p-6 sm:p-8">
          <SupportTicketForm key={desk} desk={desk} />
        </div>
      </div>
    </div>
  );
}
