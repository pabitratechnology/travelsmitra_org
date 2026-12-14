'use client';

import { useMemo, useState } from 'react';
import {
  Building2,
  Download,
  Eye,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SegmentId =
  | 'ALL'
  | 'CUSTOMER'
  | 'HOTEL_PARTNER'
  | 'WEDDING_VENDOR'
  | 'STAFF'
  | 'ADMIN';

const SEGMENTS: Array<{
  id: SegmentId;
  label: string;
  description: string;
  icon: typeof Users;
  match: (role: string) => boolean;
}> = [
  {
    id: 'ALL',
    label: 'All Accounts',
    description: 'Every registered user across Hotel Travel Mitra',
    icon: Users,
    match: () => true,
  },
  {
    id: 'CUSTOMER',
    label: 'Customers',
    description: 'Travelers, families & wedding guests',
    icon: UserCheck,
    match: (r) => r === 'CUSTOMER',
  },
  {
    id: 'HOTEL_PARTNER',
    label: 'Business Owners',
    description: 'Hotel, resort & banquet property partners',
    icon: Building2,
    match: (r) => r === 'HOTEL_PARTNER',
  },
  {
    id: 'WEDDING_VENDOR',
    label: 'Wedding Vendors',
    description: 'Planners, decorators, caterers & photographers',
    icon: Sparkles,
    match: (r) => r === 'WEDDING_VENDOR',
  },
  {
    id: 'STAFF',
    label: 'Staff & Operations',
    description: 'Sales executives & operations managers',
    icon: UserCheck,
    match: (r) => r === 'SALES_EXECUTIVE' || r === 'OPERATIONS_MANAGER',
  },
  {
    id: 'ADMIN',
    label: 'Admins',
    description: 'Platform administrators & super admins',
    icon: ShieldCheck,
    match: (r) => r === 'ADMIN' || r === 'SUPER_ADMIN',
  },
];

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'TM'
  );
}

export function AdminUsersDirectory({
  users,
  onSelectUser,
  actionMsg,
  onDismissMsg,
}: {
  users: Array<Record<string, unknown>>;
  onSelectUser: (u: Record<string, unknown>) => void;
  actionMsg?: string | null;
  onDismissMsg?: () => void;
}) {
  const [segment, setSegment] = useState<SegmentId>('ALL');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sort, setSort] = useState('newest');

  const segmentCounts = useMemo(() => {
    const counts: Record<SegmentId, number> = {
      ALL: users.length,
      CUSTOMER: 0,
      HOTEL_PARTNER: 0,
      WEDDING_VENDOR: 0,
      STAFF: 0,
      ADMIN: 0,
    };
    for (const u of users) {
      const r = String(u.role || '');
      if (r === 'CUSTOMER') counts.CUSTOMER += 1;
      else if (r === 'HOTEL_PARTNER') counts.HOTEL_PARTNER += 1;
      else if (r === 'WEDDING_VENDOR') counts.WEDDING_VENDOR += 1;
      else if (r === 'SALES_EXECUTIVE' || r === 'OPERATIONS_MANAGER') counts.STAFF += 1;
      else if (r === 'ADMIN' || r === 'SUPER_ADMIN') counts.ADMIN += 1;
    }
    return counts;
  }, [users]);

  const activeSegment = SEGMENTS.find((s) => s.id === segment) || SEGMENTS[0];

  const visibleUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users
      .filter((u) => {
        if (!activeSegment.match(String(u.role || ''))) return false;
        if (q) {
          const hay = `${String(u.fullName || '')} ${String(u.email || '')} ${String(u.phone || '')} ${String(u.businessName || '')} ${String(u.partnerCity || '')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (statusFilter === 'VERIFIED' && !u.isEmailVerified) return false;
        if (statusFilter === 'PENDING' && u.isEmailVerified) return false;
        if (statusFilter === 'ACTIVE' && u.isActive === false) return false;
        if (statusFilter === 'DISABLED' && u.isActive !== false) return false;
        return true;
      })
      .sort((a, b) => {
        if (sort === 'name_asc') return String(a.fullName).localeCompare(String(b.fullName));
        if (sort === 'name_desc') return String(b.fullName).localeCompare(String(a.fullName));
        return new Date(String(b.createdAt)).getTime() - new Date(String(a.createdAt)).getTime();
      });
  }, [users, activeSegment, search, statusFilter, sort]);

  const handleExportCsv = () => {
    const rows: string[][] = [
      ['Full Name', 'Email', 'Phone', 'Role', 'Business Name', 'Properties', 'Bookings', 'Email Verified', 'Active', 'Joined'],
      ...visibleUsers.map((u) => [
        String(u.fullName || ''),
        String(u.email || ''),
        String(u.phone || ''),
        String(u.role || ''),
        String(u.businessName || ''),
        String(u.hotelCount ?? 0),
        String(u.bookingCount ?? 0),
        u.isEmailVerified ? 'Yes' : 'No',
        u.isActive !== false ? 'Yes' : 'No',
        new Date(String(u.createdAt)).toLocaleDateString('en-IN'),
      ]),
    ];
    const csv = rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `travel-mitra-${segment.toLowerCase()}-users.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Separate Role Category Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {SEGMENTS.map((seg) => {
          const Icon = seg.icon;
          const active = seg.id === segment;
          return (
            <button
              key={seg.id}
              type="button"
              onClick={() => setSegment(seg.id)}
              className={cn(
                'text-left rounded-xl border p-4 transition-all shadow-sm',
                active
                  ? 'bg-forest-dark text-white border-forest-dark shadow-md ring-2 ring-gold/40'
                  : 'bg-white text-charcoal border-ivory-deep hover:border-gold',
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <Icon className={cn('h-4 w-4', active ? 'text-amber-300' : 'text-gold-dark')} />
                <span
                  className={cn(
                    'font-serif text-xl font-bold leading-none',
                    active ? 'text-white' : 'text-forest',
                  )}
                >
                  {segmentCounts[seg.id]}
                </span>
              </div>
              <p className={cn('text-xs font-bold', active ? 'text-white' : 'text-forest')}>
                {seg.label}
              </p>
              <p
                className={cn(
                  'text-[10px] mt-0.5 line-clamp-1',
                  active ? 'text-ivory/80' : 'text-muted',
                )}
              >
                {seg.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Directory Table Card */}
      <section className="bg-white border border-ivory-deep rounded-xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-forest">
              {activeSegment.label} ({visibleUsers.length})
            </h2>
            <p className="text-xs text-muted mt-0.5">
              {activeSegment.description}. Click any row to view all bookings, enquiries &amp; edit account.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportCsv}
            className="btn-outline py-2 px-3.5 text-xs shrink-0 self-start sm:self-auto"
          >
            <Download className="h-3.5 w-3.5" /> Export {activeSegment.label}
          </button>
        </div>

        {actionMsg && (
          <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center justify-between gap-3">
            <span>{actionMsg}</span>
            {onDismissMsg && (
              <button
                type="button"
                onClick={onDismissMsg}
                className="font-bold opacity-70 hover:opacity-100"
              >
                ✕
              </button>
            )}
          </div>
        )}

        {/* Filter & Sort Toolbar */}
        <div className="rounded-xl bg-[#FAF8F4] border border-ivory-deep p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search inside ${activeSegment.label.toLowerCase()} by name, email or phone...`}
              className="input-luxury h-9 pl-9 text-xs bg-white"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-luxury h-9 text-xs bg-white"
          >
            <option value="">All Verification &amp; Status</option>
            <option value="VERIFIED">Email Verified</option>
            <option value="PENDING">Verification Pending</option>
            <option value="ACTIVE">Account Active</option>
            <option value="DISABLED">Account Disabled</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="input-luxury h-9 text-xs bg-white"
          >
            <option value="newest">Sort: Newest Joined</option>
            <option value="name_asc">Sort: Name (A–Z)</option>
            <option value="name_desc">Sort: Name (Z–A)</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
              <tr>
                <th className="py-3 pr-4">User / Business Logo</th>
                <th className="py-3 pr-4">Email &amp; Phone</th>
                <th className="py-3 pr-4">Role &amp; Activity</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Joined</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-deep/70">
              {visibleUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-sm text-muted">
                    No accounts found in <strong>{activeSegment.label}</strong> matching your filters.
                  </td>
                </tr>
              ) : (
                visibleUsers.map((u) => {
                  const role = String(u.role || '');
                  const isBusiness = role === 'HOTEL_PARTNER' || role === 'WEDDING_VENDOR';
                  const avatarUrl = u.avatarUrl ? String(u.avatarUrl) : null;
                  const businessName = u.businessName ? String(u.businessName) : null;
                  const hotelCount = Number(u.hotelCount ?? 0);
                  const bookingCount = Number(u.bookingCount ?? 0);
                  return (
                    <tr
                      key={String(u.id)}
                      onClick={() => onSelectUser(u)}
                      className="hover:bg-ivory/60 cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          {avatarUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={avatarUrl}
                              alt={businessName || String(u.fullName)}
                              className={cn(
                                'h-10 w-10 object-cover border border-gold/40 bg-ivory shrink-0 shadow-sm',
                                isBusiness ? 'rounded-xl' : 'rounded-full',
                              )}
                            />
                          ) : (
                            <div
                              className={cn(
                                'h-10 w-10 flex items-center justify-center text-xs font-bold shrink-0 border',
                                isBusiness
                                  ? 'rounded-xl bg-[#142C3E] text-amber-300 border-gold/40'
                                  : 'rounded-full bg-forest/10 text-forest border-ivory-deep',
                              )}
                            >
                              {getInitials(businessName || String(u.fullName || 'TM'))}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-forest truncate">{String(u.fullName)}</p>
                            {businessName ? (
                              <p className="text-[11px] font-semibold text-gold-dark truncate flex items-center gap-1">
                                <Building2 className="h-3 w-3 shrink-0" />
                                {businessName}
                                {u.partnerCity ? <span className="text-muted font-normal">· {String(u.partnerCity)}</span> : null}
                              </p>
                            ) : (
                              <p className="text-[10px] text-muted">
                                {role === 'CUSTOMER' ? 'Personal Account' : 'Internal Account'}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-xs">
                        <div className="text-charcoal font-medium">{String(u.email)}</div>
                        <div className="text-muted">{String(u.phone || '—')}</div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex flex-col items-start gap-1">
                          <span className="badge-gold">{role.replace(/_/g, ' ')}</span>
                          <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                            {role === 'HOTEL_PARTNER' && (
                              <span className="inline-flex items-center gap-1 rounded bg-[#142C3E]/5 border border-[#142C3E]/15 px-1.5 py-0.5 text-[#142C3E]">
                                <Building2 className="h-2.5 w-2.5" /> {hotelCount} {hotelCount === 1 ? 'Property' : 'Properties'}
                              </span>
                            )}
                            {bookingCount > 0 && (
                              <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-emerald-800">
                                {bookingCount} {bookingCount === 1 ? 'Booking' : 'Bookings'}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-semibold space-x-1.5 whitespace-nowrap">
                        {u.isEmailVerified ? (
                          <span className="inline-block rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-800">
                            Verified
                          </span>
                        ) : (
                          <span className="inline-block rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-800">
                            Pending
                          </span>
                        )}
                        {u.isActive === false && (
                          <span className="inline-block rounded bg-red-50 border border-red-200 px-2 py-0.5 text-red-700">
                            Disabled
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-muted whitespace-nowrap">
                        {new Date(String(u.createdAt)).toLocaleDateString('en-IN')}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectUser(u);
                          }}
                          className="inline-flex items-center gap-1 rounded-md bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-light"
                        >
                          <Eye className="h-3 w-3 text-amber-300" /> View / Edit
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
