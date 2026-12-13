'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Eye, Search } from 'lucide-react';
import { enquiryService } from '@/services/catalog.service';
import { DashboardShell } from '@/components/DashboardShell';
import { EnquiryDetailDrawer } from '@/components/EnquiryDetailDrawer';

export default function MyEnquiriesPage() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);

  const { data: enquiriesRes } = useQuery({
    queryKey: ['my-enquiries'],
    queryFn: () => enquiryService.getMyEnquiries(),
  });

  const all = enquiriesRes?.data || [];
  const filtered = all.filter((enq) =>
    search
      ? String(enq.referenceCode).toLowerCase().includes(search.toLowerCase()) ||
        String(enq.destinationText || '').toLowerCase().includes(search.toLowerCase()) ||
        String(enq.type).toLowerCase().includes(search.toLowerCase())
      : true,
  );

  return (
    <DashboardShell
      title="My Enquiries"
      subtitle="Track every hotel, destination wedding, and banquet enquiry you submitted."
    >
      <div className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref code, destination..."
              className="input-luxury h-10 pl-9 text-xs"
            />
          </div>
          <Link href="/contact" className="btn-gold py-2 px-4 text-xs uppercase tracking-wider self-start">
            Submit New Enquiry
          </Link>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg bg-ivory border border-ivory-deep p-10 text-center text-sm text-muted">
            No matching enquiries found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                <tr>
                  <th className="py-3 pr-4">Reference</th>
                  <th className="py-3 pr-4">Type</th>
                  <th className="py-3 pr-4">Property / Destination</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-deep/70">
                {filtered.map((enq) => {
                  const hotel = enq.hotel as { name?: string } | null;
                  return (
                    <tr key={String(enq.id)} className="hover:bg-ivory/50">
                      <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-forest">
                        {String(enq.referenceCode)}
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-semibold">{String(enq.type)}</td>
                      <td className="py-3.5 pr-4">{hotel?.name || String(enq.destinationText || '-')}</td>
                      <td className="py-3.5 pr-4">
                        <span className="badge-gold">{String(enq.leadStatus)}</span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(enq)}
                          className="inline-flex items-center gap-1 rounded-md bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-light"
                        >
                          <Eye className="h-3.5 w-3.5 text-amber-300" /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EnquiryDetailDrawer enquiry={selected} onClose={() => setSelected(null)} />
    </DashboardShell>
  );
}
