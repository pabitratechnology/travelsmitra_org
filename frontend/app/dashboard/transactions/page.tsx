'use client';

import { useQuery } from '@tanstack/react-query';
import { CreditCard } from 'lucide-react';
import Link from 'next/link';
import { enquiryService } from '@/services/catalog.service';
import { DashboardShell } from '@/components/DashboardShell';
import { formatInr } from '@/lib/utils';

export default function TransactionsPage() {
  const { data: bookingsRes } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => enquiryService.getMyBookings(),
  });
  const bookings = bookingsRes?.data || [];

  const totalPaid = bookings.reduce((sum, b) => sum + Number(b.advancePaid ?? 0), 0);
  const totalBalance = bookings.reduce((sum, b) => sum + Number(b.balanceAmount ?? 0), 0);

  return (
    <DashboardShell
      title="Booking Transactions"
      subtitle="View verified advance payments, balances, and GST booking summaries."
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm">
          <span className="text-xs uppercase tracking-wider text-muted">Total Transactions</span>
          <p className="font-serif text-3xl font-bold text-forest mt-1">{bookings.length}</p>
        </div>
        <div className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm">
          <span className="text-xs uppercase tracking-wider text-muted">Total Advance Paid</span>
          <p className="font-serif text-3xl font-bold text-emerald-800 mt-1">{formatInr(totalPaid)}</p>
        </div>
        <div className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm">
          <span className="text-xs uppercase tracking-wider text-muted">Remaining Balance</span>
          <p className="font-serif text-3xl font-bold text-forest mt-1">{formatInr(totalBalance)}</p>
        </div>
      </div>

      <section className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
        <h2 className="font-serif text-2xl font-bold text-forest mb-4">Payment History</h2>
        {bookings.length === 0 ? (
          <div className="rounded-lg bg-ivory border border-ivory-deep p-10 text-center">
            <CreditCard className="h-10 w-10 text-muted mx-auto mb-3" />
            <p className="font-serif text-xl text-forest">No transactions yet</p>
            <p className="text-xs text-muted mt-1 max-w-md mx-auto">
              Enquiries are completely free. Once you approve a quotation and complete payment, invoices and transaction records will appear here.
            </p>
            <Link href="/hotels" className="btn-gold mt-5 text-xs">
              Explore Hotels
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                <tr>
                  <th className="py-3 pr-4">Booking Code</th>
                  <th className="py-3 pr-4">Hotel</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Advance Paid</th>
                  <th className="py-3 pr-4">Balance</th>
                  <th className="py-3">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-deep/70">
                {bookings.map((b) => {
                  const hotel = b.hotel as { name?: string } | null;
                  return (
                    <tr key={String(b.id)} className="hover:bg-ivory/40">
                      <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-forest">
                        {String(b.bookingCode)}
                      </td>
                      <td className="py-3.5 pr-4">{hotel?.name || '-'}</td>
                      <td className="py-3.5 pr-4 font-semibold">{formatInr(b.totalAmount as number)}</td>
                      <td className="py-3.5 pr-4 text-emerald-800">{formatInr(b.advancePaid as number)}</td>
                      <td className="py-3.5 pr-4">{formatInr(b.balanceAmount as number)}</td>
                      <td className="py-3.5">
                        <span className="badge-gold">{String(b.paymentStatus)}</span>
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
