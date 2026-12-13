'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheck } from 'lucide-react';
import { enquiryService } from '@/services/catalog.service';
import { DashboardShell } from '@/components/DashboardShell';
import { formatInr } from '@/lib/utils';

export default function MyBookingsPage() {
  const { data: bookingsRes } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => enquiryService.getMyBookings(),
  });
  const bookings = bookingsRes?.data || [];

  return (
    <DashboardShell
      title="Trips & Bookings"
      subtitle="View your tailored quotations, upcoming stays, and confirmed reservations."
    >
      <section className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
        {bookings.length === 0 ? (
          <div className="rounded-lg bg-ivory border border-ivory-deep p-12 text-center">
            <CalendarCheck className="h-10 w-10 text-muted mx-auto mb-3" />
            <p className="font-serif text-2xl text-forest">No trips or bookings yet</p>
            <p className="text-xs text-muted mt-1 max-w-md mx-auto">
              Once our concierge verifies availability with your selected hotel and confirms your quotation, your booking will appear here.
            </p>
            <Link href="/hotels" className="btn-gold mt-5 text-xs">
              Browse Hotels &amp; Resorts
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                <tr>
                  <th className="py-3 pr-4">Booking Code</th>
                  <th className="py-3 pr-4">Hotel</th>
                  <th className="py-3 pr-4">Total Tariff</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-deep/70">
                {bookings.map((b) => {
                  const hotel = b.hotel as { name?: string } | null;
                  return (
                    <tr key={String(b.id)}>
                      <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-forest">
                        {String(b.bookingCode)}
                      </td>
                      <td className="py-3.5 pr-4">{hotel?.name || '-'}</td>
                      <td className="py-3.5 pr-4 font-semibold text-forest">
                        {formatInr(b.totalAmount as number)}
                      </td>
                      <td className="py-3.5">
                        <span className="badge-gold">{String(b.status)}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
