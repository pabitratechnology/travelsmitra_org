'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  BarChart3,
  Building2,
  CalendarCheck,
  CalendarHeart,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileText,
  Globe2,
  Headphones,
  Hotel,
  IndianRupee,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldAlert,
  Star,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { dashboardService } from '@/services/catalog.service';
import { clearStoredSession } from '@/services/api-client';
import { cn, formatInr } from '@/lib/utils';
import { TravelMitraLogo } from '@/components/TravelMitraLogo';
import { EnquiryDetailDrawer } from '@/components/EnquiryDetailDrawer';
import { HotelEditDrawer } from '@/components/HotelEditDrawer';
import { AdminUserEditDrawer } from '@/components/AdminUserEditDrawer';
import { AdminUsersDirectory } from '@/components/AdminUsersDirectory';
import { AdminAnalyticsPanel } from '@/components/AdminAnalyticsPanel';
import { AdminCreateModal, type CreateEntityTab } from '@/components/AdminCreateModal';
import { AdminSupportDesk } from '@/components/AdminSupportDesk';
import { HotelEventsManager } from '@/components/HotelEventsManager';
import { PropertyOnboardingWizard } from '@/components/PropertyOnboardingWizard';
import { AdminQuotationBuilder, type QuotationSource } from '@/components/AdminQuotationBuilder';
import { AdminSeoAuditPanel } from '@/components/AdminSeoAuditPanel';

type AdminTab =
  | 'overview'
  | 'analytics'
  | 'crm'
  | 'quotations'
  | 'user-support'
  | 'partner-support'
  | 'hotels'
  | 'bookings'
  | 'weddings'
  | 'partners'
  | 'users'
  | 'reviews'
  | 'commissions'
  | 'seo-audit'
  | 'settings';

export default function AdminDashboardPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  useEffect(() => {
    const validTabs: AdminTab[] = [
      'overview',
      'analytics',
      'crm',
      'quotations',
      'user-support',
      'partner-support',
      'hotels',
      'bookings',
      'weddings',
      'partners',
      'users',
      'reviews',
      'commissions',
      'seo-audit',
      'settings',
    ];
    const syncFromUrl = () => {
      const tabParam = new URLSearchParams(window.location.search).get('tab') as AdminTab | null;
      if (tabParam && validTabs.includes(tabParam)) {
        setActiveTab(tabParam);
      } else {
        setActiveTab('overview');
      }
    };
    syncFromUrl();
    const onTabEvent = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail as AdminTab | undefined;
      if (detail && validTabs.includes(detail)) {
        setActiveTab(detail);
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('tm-dashboard-tab', onTabEvent);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('tm-dashboard-tab', onTabEvent);
    };
  }, []);
  const [leadFilter, setLeadFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Record<string, unknown> | null>(null);
  const [quotationSource, setQuotationSource] = useState<QuotationSource | null>(null);
  const [editingHotelId, setEditingHotelId] = useState<string | null>(null);
  const [selectedEventHotelId, setSelectedEventHotelId] = useState<string>('');
  const [editingUser, setEditingUser] = useState<Record<string, unknown> | null>(null);
  const [userActionMsg, setUserActionMsg] = useState<string | null>(null);
  const [createModalTab, setCreateModalTab] = useState<CreateEntityTab | null>(null);
  const [showAdminWizard, setShowAdminWizard] = useState(false);

  // Admin Hotels filterization & pagination state
  const [hotelCityFilter, setHotelCityFilter] = useState('');
  const [hotelCategoryFilter, setHotelCategoryFilter] = useState('');
  const [hotelStatusFilter, setHotelStatusFilter] = useState('');
  const [hotelStarFilter, setHotelStarFilter] = useState('');
  const [hotelFeaturedOnly, setHotelFeaturedOnly] = useState(false);
  const [hotelWeddingOnly, setHotelWeddingOnly] = useState(false);
  const [hotelHasRoomsOnly, setHotelHasRoomsOnly] = useState(false);
  const [hotelSort, setHotelSort] = useState('name_asc');
  const [hotelPage, setHotelPage] = useState(1);
  const [hotelActionMsg, setHotelActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [pendingHotelId, setPendingHotelId] = useState<string | null>(null);
  const HOTEL_PAGE_SIZE = 25;

  // SEO form state
  const [seoPageKey, setSeoPageKey] = useState('home');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDesc, setSeoDesc] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  const [seoMsg, setSeoMsg] = useState<string | null>(null);

  const { data: overviewRes, isError, refetch } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () => dashboardService.getAdminOverview(),
  });
  const { data: hotelsRes } = useQuery({
    queryKey: ['admin-hotels'],
    queryFn: () => dashboardService.getAdminHotels(),
    enabled: activeTab === 'hotels' || activeTab === 'overview' || activeTab === 'analytics',
  });
  const { data: bookingsRes } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: () => dashboardService.getAdminBookings(),
    enabled: activeTab === 'bookings',
  });
  const { data: weddingsRes } = useQuery({
    queryKey: ['admin-weddings'],
    queryFn: () => dashboardService.getAdminWeddings(),
    enabled: activeTab === 'weddings',
  });
  const { data: partnersRes } = useQuery({
    queryKey: ['admin-partners'],
    queryFn: () => dashboardService.getAdminPartners(),
  });
  const { data: enquiriesRes } = useQuery({
    queryKey: ['admin-enquiries', leadFilter],
    queryFn: () => dashboardService.getAdminEnquiries(leadFilter || undefined),
  });
  const { data: usersRes } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => dashboardService.getAdminUsers(),
    enabled: activeTab === 'users',
  });
  const { data: reviewsRes } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: () => dashboardService.getAdminReviews(),
    enabled: activeTab === 'reviews',
  });
  const { data: commissionsRes } = useQuery({
    queryKey: ['admin-commissions'],
    queryFn: () => dashboardService.getAdminCommissions(),
    enabled: activeTab === 'commissions',
  });
  const { data: settingsRes } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => dashboardService.getAdminSettings(),
    enabled: activeTab === 'settings',
  });
  const { data: auditRes } = useQuery({
    queryKey: ['admin-audit-logs'],
    queryFn: () => dashboardService.getAdminAuditLogs(),
    enabled: activeTab === 'settings',
  });
  const { data: analyticsRes } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => dashboardService.getAdminAnalytics(),
    enabled: activeTab === 'analytics' || activeTab === 'overview',
  });

  const hotelApprovalMut = useMutation({
    mutationFn: ({ id, payload }: { id: string; label?: string; payload: { approvalStatus: string; isFeatured?: boolean; isVisible?: boolean } }) => {
      setPendingHotelId(id);
      return dashboardService.updateHotelApproval(id, payload);
    },
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-hotels'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      qc.invalidateQueries({ queryKey: ['hotels'] });
      setHotelActionMsg({
        type: 'success',
        text: vars.label || `Property updated (${vars.payload.approvalStatus}).`,
      });
    },
    onError: (err) => {
      setHotelActionMsg({
        type: 'error',
        text: (err as Error)?.message || 'Failed to update hotel status.',
      });
    },
    onSettled: () => setPendingHotelId(null),
  });

  const partnerStatusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      dashboardService.updatePartnerStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-partners'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    },
  });

  const vendorStatusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      dashboardService.updateVendorStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-weddings'] }),
  });

  const reviewMut = useMutation({
    mutationFn: ({ id, isApproved }: { id: string; isApproved: boolean }) =>
      dashboardService.toggleReviewApproval(id, isApproved),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-reviews'] }),
  });

  const leadStatusMut = useMutation({
    mutationFn: ({ id, leadStatus }: { id: string; leadStatus: string }) =>
      dashboardService.updateEnquiryCrm(id, { leadStatus }),
    onSuccess: (_res, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
      if (selectedEnquiry && String(selectedEnquiry.id) === vars.id) {
        setSelectedEnquiry({ ...selectedEnquiry, leadStatus: vars.leadStatus });
      }
    },
  });

  const seoMut = useMutation({
    mutationFn: () =>
      dashboardService.saveSeoSetting({
        pageKey: seoPageKey,
        title: seoTitle,
        description: seoDesc,
        keywords: seoKeywords,
      }),
    onSuccess: (res) => {
      setSeoMsg(res.message || 'SEO setting saved.');
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
    },
  });

  const handleAddNote = async (id: string, summary: string) => {
    const res = await dashboardService.addEnquiryActivity(id, { activityType: 'NOTE', summary });
    qc.invalidateQueries({ queryKey: ['admin-enquiries'] });
    if (selectedEnquiry && String(selectedEnquiry.id) === id) {
      const prev = (selectedEnquiry.activities as Array<Record<string, unknown>>) || [];
      setSelectedEnquiry({ ...selectedEnquiry, activities: [res.data, ...prev] });
    }
  };

  if (isError) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-6">
        <div className="bg-white border border-ivory-deep rounded-2xl p-10 text-center max-w-md w-full shadow-luxury">
          <ShieldAlert className="h-12 w-12 text-gold-dark mx-auto mb-3" />
          <h1 className="font-serif text-3xl font-bold text-forest">Admin Access Required</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with an authorized Hotel Travel Mitra administrator account (`admin@travelmitra.in`).
          </p>
          <button onClick={() => router.push('/login')} className="btn-gold mt-6 w-full">
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const stats = (overviewRes?.data || {}) as Record<string, unknown>;
  const allEnquiries = enquiriesRes?.data || [];
  const allPartners = partnersRes?.data || [];
  const hotels = hotelsRes?.data || [];
  const bookings = bookingsRes?.data || [];
  const weddings = weddingsRes?.data;
  const users = usersRes?.data || [];
  const reviews = reviewsRes?.data || [];
  const commissions = commissionsRes?.data || [];
  const settings = settingsRes?.data;
  const auditLogs = auditRes?.data || [];

  const userSupportTickets = allEnquiries.filter((e) => String(e.type) === 'USER_SUPPORT');
  const partnerSupportTickets = allEnquiries.filter((e) => String(e.type) === 'PARTNER_SUPPORT');
  const leadEnquiries = allEnquiries.filter(
    (e) => String(e.type) !== 'USER_SUPPORT' && String(e.type) !== 'PARTNER_SUPPORT',
  );

  const q = searchQuery.toLowerCase();
  const filteredEnquiries = leadEnquiries.filter((e) =>
    !q ||
    String(e.referenceCode).toLowerCase().includes(q) ||
    String(e.contactName).toLowerCase().includes(q) ||
    String(e.destinationText || '').toLowerCase().includes(q),
  );
  const filteredHotels = hotels.filter((h) =>
    !q ||
    String(h.name).toLowerCase().includes(q) ||
    String(h.city).toLowerCase().includes(q),
  );
  const filteredPartners = allPartners.filter((p) =>
    !q ||
    String(p.businessName).toLowerCase().includes(q) ||
    String(p.city).toLowerCase().includes(q),
  );
  const filteredUsers = users.filter((u) =>
    !q ||
    String(u.fullName).toLowerCase().includes(q) ||
    String(u.email).toLowerCase().includes(q),
  );

  const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'crm', label: 'Enquiry CRM', icon: Inbox, count: leadEnquiries.length },
    { id: 'quotations', label: 'Quotations', icon: FileText },
    { id: 'user-support', label: 'User Support', icon: Headphones, count: userSupportTickets.length },
    { id: 'partner-support', label: 'Partner Support', icon: Building2, count: partnerSupportTickets.length },
    { id: 'hotels', label: 'Hotels & Properties', icon: Hotel, count: Number(stats.totalHotels ?? 0) },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck, count: Number(stats.totalBookings ?? 0) },
    { id: 'weddings', label: 'Weddings & Events', icon: CalendarHeart },
    { id: 'partners', label: 'Partners', icon: Building2, count: allPartners.length },
    { id: 'users', label: 'All Users', icon: Users },
    { id: 'reviews', label: 'Reviews', icon: Star, count: Number(stats.totalReviews ?? 0) },
    { id: 'commissions', label: 'Commissions', icon: Wallet },
    { id: 'seo-audit', label: 'SEO Audit', icon: Globe2 },
    { id: 'settings', label: 'Settings & Logs', icon: Settings },
  ];

  const Sidebar = (
    <div className="flex flex-col h-full bg-forest-dark text-white">
      <div className="px-5 py-5 border-b border-white/10">
        <TravelMitraLogo variant="dark" compact />
        <p className="mt-2.5 text-[10px] font-bold uppercase tracking-[0.22em] text-amber-300">
          Super Admin Command Center
        </p>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={cn(
                'w-full flex items-center justify-between rounded-lg px-3.5 py-2 text-[13px] font-medium transition-all',
                active
                  ? 'bg-gold text-white shadow-sm'
                  : 'text-ivory/90 hover:bg-white/10 hover:text-white',
              )}
            >
              <span className="inline-flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.count !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 text-[10px] font-bold',
                    active ? 'bg-white/25 text-white' : 'bg-white/10 text-amber-300',
                  )}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
      <div className="p-3 border-t border-white/10 space-y-1.5">
        <Link
          href="/"
          className="w-full flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold text-ivory/90 hover:bg-white/10"
        >
          <ExternalLink className="h-4 w-4 text-amber-300" />
          View Live Website
        </Link>
        <button
          type="button"
          onClick={() => {
            clearStoredSession();
            router.push('/login');
          }}
          className="w-full flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold text-ivory/90 hover:bg-red-500/80"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F2EC] flex">
      <aside className="hidden lg:block w-68 xl:w-72 shrink-0 sticky top-0 h-screen">{Sidebar}</aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-4 p-1.5 rounded-md bg-white/10 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {Sidebar}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-ivory-deep px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 rounded-md border border-ivory-deep text-forest"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-lg sm:text-xl font-bold text-forest truncate">
              {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (activeTab === 'hotels') {
                  setShowAdminWizard((v) => !v);
                } else if (activeTab === 'weddings') {
                  setCreateModalTab('venue');
                } else {
                  setCreateModalTab('user');
                }
              }}
              className="btn-gold py-1.5 px-4 text-xs whitespace-nowrap"
            >
              {activeTab === 'hotels' && showAdminWizard ? (
                <>
                  <X className="h-3.5 w-3.5" /> Close Wizard
                </>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" />{' '}
                  {activeTab === 'hotels'
                    ? 'Add Property'
                    : activeTab === 'weddings'
                      ? 'Add Venue'
                      : 'Add New'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                clearStoredSession();
                router.push('/login');
              }}
              title="Sign Out"
              aria-label="Sign Out"
              className="lg:hidden inline-flex items-center gap-1 rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-bold text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden xs:inline">Sign Out</span>
            </button>
            {['crm', 'hotels', 'partners', 'users'].includes(activeTab) && (
              <div className="hidden sm:block relative w-64">
                <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search listings, users, refs..."
                  className="input-luxury h-9 pl-9 text-xs"
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                refetch();
                qc.invalidateQueries();
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-ivory-deep bg-ivory px-3 py-2 text-xs font-semibold text-forest hover:border-gold"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        <main className="p-5 sm:p-8 space-y-6 flex-1">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Customers', value: String(stats.totalCustomers ?? 0), icon: Users },
                  { label: 'Listed Hotels', value: String(stats.totalHotels ?? 0), icon: Hotel },
                  { label: 'Total Enquiries', value: String(stats.totalEnquiries ?? 0), icon: Inbox },
                  { label: 'Wedding Leads', value: String(stats.weddingEnquiries ?? 0), icon: CalendarHeart },
                  { label: 'Pending Approvals', value: String(stats.pendingApprovals ?? 0), icon: ShieldAlert },
                  { label: 'Partners', value: String(stats.totalPartners ?? 0), icon: Building2 },
                  { label: 'Guest Reviews', value: String(stats.totalReviews ?? 0), icon: Star },
                  { label: 'Commission Rev.', value: formatInr(stats.commissionRevenue as number), icon: IndianRupee },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <div key={k.label} className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                        <span>{k.label}</span>
                        <Icon className="h-4 w-4 text-gold-dark" />
                      </div>
                      <p className="font-serif text-2xl font-bold text-forest">{k.value}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-8 bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-serif text-xl font-bold text-forest">Recent Enquiries</h2>
                    <button onClick={() => setActiveTab('crm')} className="text-xs font-bold text-gold-dark hover:underline">
                      Open CRM →
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                        <tr>
                          <th className="py-2.5 pr-3">Ref</th>
                          <th className="py-2.5 pr-3">Contact</th>
                          <th className="py-2.5 pr-3">Type</th>
                          <th className="py-2.5 pr-3">Status</th>
                          <th className="py-2.5 text-right">View</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ivory-deep/70">
                        {allEnquiries.slice(0, 6).map((enq) => (
                          <tr key={String(enq.id)} className="hover:bg-ivory/40">
                            <td className="py-3 pr-3 font-mono text-xs font-semibold text-forest">{String(enq.referenceCode)}</td>
                            <td className="py-3 pr-3 font-semibold">{String(enq.contactName)}</td>
                            <td className="py-3 pr-3 text-xs">{String(enq.type)}</td>
                            <td className="py-3 pr-3"><span className="badge-gold">{String(enq.leadStatus)}</span></td>
                            <td className="py-3 text-right">
                              <button onClick={() => setSelectedEnquiry(enq)} className="inline-flex items-center gap-1 rounded-md bg-forest px-2.5 py-1 text-xs font-semibold text-white">
                                <Eye className="h-3.5 w-3.5 text-amber-300" /> View
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="xl:col-span-4 bg-white border border-ivory-deep rounded-xl p-6 shadow-sm space-y-3">
                  <h2 className="font-serif text-xl font-bold text-forest mb-2">Listings Breakdown</h2>
                  {[
                    { label: 'Hotels & Resorts', val: stats.totalHotels ?? 0, tab: 'hotels' as AdminTab },
                    { label: 'Room Categories', val: stats.totalRooms ?? 0, tab: 'hotels' as AdminTab },
                    { label: 'Wedding Venues', val: stats.totalVenues ?? 0, tab: 'weddings' as AdminTab },
                    { label: 'Banquet Halls', val: stats.totalBanquets ?? 0, tab: 'weddings' as AdminTab },
                    { label: 'Vendors', val: stats.totalVendors ?? 0, tab: 'weddings' as AdminTab },
                  ].map((item) => (
                    <button
                      key={item.label}
                      onClick={() => setActiveTab(item.tab)}
                      className="w-full flex items-center justify-between rounded-lg bg-ivory px-4 py-3 border border-ivory-deep hover:border-gold transition-colors"
                    >
                      <span className="text-xs font-semibold text-charcoal">{item.label}</span>
                      <span className="font-serif text-lg font-bold text-forest">{String(item.val)}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ANALYTICS */}
          {activeTab === 'analytics' && (
            <AdminAnalyticsPanel
              analytics={analyticsRes?.data}
              hotels={hotels}
              stats={stats}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {/* ENQUIRY CRM */}
          {activeTab === 'crm' && (
            <section className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <h2 className="font-serif text-2xl font-bold text-forest">Enquiry CRM Pipeline</h2>
                <select value={leadFilter} onChange={(e) => setLeadFilter(e.target.value)} className="input-luxury sm:w-56 h-10 text-xs">
                  <option value="">All Lead Statuses</option>
                  <option value="NEW">NEW</option>
                  <option value="CONTACTED">CONTACTED</option>
                  <option value="FOLLOW_UP_REQUIRED">FOLLOW_UP_REQUIRED</option>
                  <option value="AVAILABILITY_CHECKING">AVAILABILITY_CHECKING</option>
                  <option value="QUOTATION_SENT">QUOTATION_SENT</option>
                  <option value="NEGOTIATION">NEGOTIATION</option>
                  <option value="BOOKING_CONFIRMED">BOOKING_CONFIRMED</option>
                  <option value="LOST">LOST</option>
                </select>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                    <tr>
                      <th className="py-3 pr-4">Ref</th>
                      <th className="py-3 pr-4">Type</th>
                      <th className="py-3 pr-4">Contact</th>
                      <th className="py-3 pr-4">Destination</th>
                      <th className="py-3 pr-4">Status</th>
                      <th className="py-3 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory-deep/70">
                    {filteredEnquiries.map((enq) => (
                      <tr key={String(enq.id)} className="hover:bg-ivory/40">
                        <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-forest">{String(enq.referenceCode)}</td>
                        <td className="py-3.5 pr-4 text-xs font-semibold">{String(enq.type)}</td>
                        <td className="py-3.5 pr-4">
                          <div className="font-semibold">{String(enq.contactName)}</div>
                          <div className="text-xs text-muted">{String(enq.contactPhone)}</div>
                        </td>
                        <td className="py-3.5 pr-4 text-muted">{String(enq.destinationText || '-')}</td>
                        <td className="py-3.5 pr-4">
                          <select
                            value={String(enq.leadStatus)}
                            onChange={(e) => leadStatusMut.mutate({ id: String(enq.id), leadStatus: e.target.value })}
                            className="rounded-md border border-ivory-deep bg-white px-2.5 py-1.5 text-xs font-semibold text-forest"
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
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setQuotationSource({ kind: 'enquiry', record: enq });
                                setActiveTab('quotations');
                              }}
                              className="inline-flex items-center gap-1 rounded-md bg-[#B85C32] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#9E4A25]"
                            >
                              <FileText className="h-3.5 w-3.5" /> Create Quotation
                            </button>
                            <button onClick={() => setSelectedEnquiry(enq)} className="inline-flex items-center gap-1 rounded-md bg-forest px-3 py-1.5 text-xs font-semibold text-white">
                              <Eye className="h-3.5 w-3.5 text-amber-300" /> View
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* QUOTATION STUDIO */}
          {activeTab === 'quotations' && (
            <AdminQuotationBuilder
              hotels={hotels}
              initialSource={quotationSource}
              onQuotationSent={() => qc.invalidateQueries({ queryKey: ['admin-enquiries'] })}
            />
          )}

          {/* USER SUPPORT DESK */}
          {activeTab === 'user-support' && (
            <AdminSupportDesk desk="USER" tickets={userSupportTickets} />
          )}

          {/* PARTNER SUPPORT DESK */}
          {activeTab === 'partner-support' && (
            <AdminSupportDesk desk="PARTNER" tickets={partnerSupportTickets} />
          )}

          {/* HOTELS & PROPERTIES */}
          {activeTab === 'hotels' && (() => {
            const uniqueCities = Array.from(
              new Set(hotels.map((h) => String(h.city || '').trim()).filter(Boolean)),
            ).sort((a, b) => a.localeCompare(b));

            const approvedCount = hotels.filter((h) => String(h.approvalStatus) === 'APPROVED').length;
            const pendingCount = hotels.filter((h) => String(h.approvalStatus) === 'PENDING_APPROVAL').length;
            const featuredCount = hotels.filter((h) => Boolean(h.isFeatured)).length;
            const weddingCount = hotels.filter((h) => Boolean(h.hasWeddingFacilities)).length;

            const advancedFiltered = hotels
              .filter((h) => {
                if (q) {
                  const hay = `${String(h.name || '')} ${String(h.city || '')} ${String(h.state || '')} ${String(h.address || '')}`.toLowerCase();
                  if (!hay.includes(q)) return false;
                }
                if (hotelCityFilter && String(h.city || '') !== hotelCityFilter) return false;
                if (hotelCategoryFilter && String(h.category || '') !== hotelCategoryFilter) return false;
                if (hotelStatusFilter && String(h.approvalStatus || '') !== hotelStatusFilter) return false;
                if (hotelStarFilter && Number(h.starRating || 0) !== Number(hotelStarFilter)) return false;
                if (hotelFeaturedOnly && !h.isFeatured) return false;
                if (hotelWeddingOnly && !h.hasWeddingFacilities) return false;
                if (hotelHasRoomsOnly) {
                  const cnt = h._count as { roomTypes?: number } | undefined;
                  if ((cnt?.roomTypes ?? 0) === 0) return false;
                }
                return true;
              })
              .sort((a, b) => {
                if (hotelSort === 'name_asc') return String(a.name).localeCompare(String(b.name));
                if (hotelSort === 'name_desc') return String(b.name).localeCompare(String(a.name));
                if (hotelSort === 'price_asc') return Number(a.startingPrice || 0) - Number(b.startingPrice || 0);
                if (hotelSort === 'price_desc') return Number(b.startingPrice || 0) - Number(a.startingPrice || 0);
                if (hotelSort === 'rooms_desc') {
                  const ac = (a._count as { roomTypes?: number } | undefined)?.roomTypes ?? 0;
                  const bc = (b._count as { roomTypes?: number } | undefined)?.roomTypes ?? 0;
                  return bc - ac;
                }
                return 0;
              });

            const totalPages = Math.max(1, Math.ceil(advancedFiltered.length / HOTEL_PAGE_SIZE));
            const safePage = Math.min(hotelPage, totalPages);
            const paginatedHotels = advancedFiltered.slice(
              (safePage - 1) * HOTEL_PAGE_SIZE,
              safePage * HOTEL_PAGE_SIZE,
            );

            const resetHotelFilters = () => {
              setSearchQuery('');
              setHotelCityFilter('');
              setHotelCategoryFilter('');
              setHotelStatusFilter('');
              setHotelStarFilter('');
              setHotelFeaturedOnly(false);
              setHotelWeddingOnly(false);
              setHotelHasRoomsOnly(false);
              setHotelSort('name_asc');
              setHotelPage(1);
            };

            return (
              <section className="space-y-5">
                {/* Summary KPI Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {[
                    { label: 'Total Properties', value: hotels.length, cls: 'text-forest' },
                    { label: 'Approved', value: approvedCount, cls: 'text-emerald-700' },
                    { label: 'Pending Review', value: pendingCount, cls: 'text-amber-700' },
                    { label: 'Featured', value: featuredCount, cls: 'text-gold-dark' },
                    { label: 'Wedding Ready', value: weddingCount, cls: 'text-forest' },
                  ].map((kpi) => (
                    <div key={kpi.label} className="bg-white border border-ivory-deep rounded-xl p-4 shadow-sm">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-muted">{kpi.label}</p>
                      <p className={cn('font-serif text-2xl font-bold mt-1', kpi.cls)}>{kpi.value}</p>
                    </div>
                  ))}
                </div>

                {/* Filter & Table Card */}
                <div className="bg-white border border-ivory-deep rounded-xl p-5 sm:p-6 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-2xl font-bold text-forest">All Hotels &amp; Properties</h2>
                      <p className="text-xs text-muted mt-0.5">
                        Showing <strong className="text-forest">{paginatedHotels.length}</strong> of{' '}
                        <strong className="text-forest">{advancedFiltered.length}</strong> filtered properties ({hotels.length} total)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetHotelFilters}
                      className="text-xs font-bold uppercase tracking-wider text-gold-dark hover:text-forest self-start sm:self-auto"
                    >
                      Reset Filters
                    </button>
                  </div>

                  {showAdminWizard && (
                    <div className="pt-2 pb-4 border-b border-ivory-deep">
                      <PropertyOnboardingWizard
                        mode="admin"
                        onComplete={(doneMsg) => {
                          setHotelActionMsg({ type: 'success', text: doneMsg });
                          setShowAdminWizard(false);
                        }}
                      />
                    </div>
                  )}

                  {hotelActionMsg && (
                    <div
                      className={cn(
                        'rounded-lg border px-4 py-2.5 text-xs font-semibold flex items-center justify-between gap-3',
                        hotelActionMsg.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-red-50 border-red-200 text-red-800',
                      )}
                    >
                      <span>{hotelActionMsg.text}</span>
                      <button
                        type="button"
                        onClick={() => setHotelActionMsg(null)}
                        className="font-bold opacity-70 hover:opacity-100"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Advanced Filter Toolbar */}
                  <div className="rounded-xl bg-[#FAF8F4] border border-ivory-deep p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setHotelPage(1);
                        }}
                        placeholder="Search name, city, address..."
                        className="input-luxury h-9 text-xs lg:col-span-2 bg-white"
                      />
                      <select
                        value={hotelCityFilter}
                        onChange={(e) => {
                          setHotelCityFilter(e.target.value);
                          setHotelPage(1);
                        }}
                        className="input-luxury h-9 text-xs bg-white"
                      >
                        <option value="">All Cities ({uniqueCities.length})</option>
                        {uniqueCities.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                      <select
                        value={hotelCategoryFilter}
                        onChange={(e) => {
                          setHotelCategoryFilter(e.target.value);
                          setHotelPage(1);
                        }}
                        className="input-luxury h-9 text-xs bg-white"
                      >
                        <option value="">All Categories</option>
                        <option value="LUXURY_HOTEL">Luxury Hotel</option>
                        <option value="LUXURY_RESORT">Luxury Resort</option>
                        <option value="BEACH_RESORT">Beach Resort</option>
                        <option value="HERITAGE_HOTEL">Heritage Hotel</option>
                        <option value="WEDDING_RESORT">Wedding Resort</option>
                        <option value="BUSINESS_HOTEL">Business Hotel</option>
                        <option value="FAMILY_HOTEL">Family Hotel</option>
                        <option value="BUDGET_HOTEL">Budget Hotel</option>
                      </select>
                      <select
                        value={hotelStatusFilter}
                        onChange={(e) => {
                          setHotelStatusFilter(e.target.value);
                          setHotelPage(1);
                        }}
                        className="input-luxury h-9 text-xs bg-white"
                      >
                        <option value="">All Status</option>
                        <option value="APPROVED">Approved</option>
                        <option value="PENDING_APPROVAL">Pending Approval</option>
                        <option value="SUSPENDED">Suspended</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                      <select
                        value={hotelSort}
                        onChange={(e) => {
                          setHotelSort(e.target.value);
                          setHotelPage(1);
                        }}
                        className="input-luxury h-9 text-xs bg-white"
                      >
                        <option value="name_asc">Sort: Name (A–Z)</option>
                        <option value="name_desc">Sort: Name (Z–A)</option>
                        <option value="price_asc">Sort: Price Low–High</option>
                        <option value="price_desc">Sort: Price High–Low</option>
                        <option value="rooms_desc">Sort: Most Rooms</option>
                      </select>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <select
                        value={hotelStarFilter}
                        onChange={(e) => {
                          setHotelStarFilter(e.target.value);
                          setHotelPage(1);
                        }}
                        className="rounded-md border border-ivory-deep bg-white px-2.5 py-1 text-xs font-semibold text-charcoal"
                      >
                        <option value="">Any Star Rating</option>
                        <option value="5">5 Star</option>
                        <option value="4">4 Star</option>
                        <option value="3">3 Star</option>
                        <option value="2">2 Star</option>
                      </select>
                      {[
                        { label: 'Featured Only', checked: hotelFeaturedOnly, set: setHotelFeaturedOnly },
                        { label: 'Wedding Ready', checked: hotelWeddingOnly, set: setHotelWeddingOnly },
                        { label: 'Has Room Types', checked: hotelHasRoomsOnly, set: setHotelHasRoomsOnly },
                      ].map((toggle) => (
                        <label
                          key={toggle.label}
                          className="inline-flex items-center gap-1.5 rounded-full border border-ivory-deep bg-white px-3 py-1 text-xs font-semibold text-charcoal cursor-pointer hover:border-gold"
                        >
                          <input
                            type="checkbox"
                            checked={toggle.checked}
                            onChange={(e) => {
                              toggle.set(e.target.checked);
                              setHotelPage(1);
                            }}
                            className="accent-forest h-3.5 w-3.5"
                          />
                          {toggle.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                        <tr>
                          <th className="py-3 pr-4">Property</th>
                          <th className="py-3 pr-4">City</th>
                          <th className="py-3 pr-4">Category</th>
                          <th className="py-3 pr-4">Price</th>
                          <th className="py-3 pr-4">Status</th>
                          <th className="py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ivory-deep/70">
                        {paginatedHotels.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-10 text-center text-sm text-muted">
                              No hotels match the selected filters.
                            </td>
                          </tr>
                        ) : (
                          paginatedHotels.map((h) => {
                            const cnt = h._count as { roomTypes?: number } | undefined;
                            const status = String(h.approvalStatus);
                            const statusCls =
                              status === 'APPROVED'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : status === 'SUSPENDED' || status === 'REJECTED'
                                  ? 'bg-red-50 text-red-700 border-red-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200';
                            return (
                              <tr key={String(h.id)} className="hover:bg-ivory/40">
                                <td className="py-3.5 pr-4">
                                  <div className="flex items-center gap-2">
                                    <Link href={`/hotels/${String(h.slug)}`} className="font-semibold text-forest hover:text-gold-dark">
                                      {String(h.name)}
                                    </Link>
                                    {Boolean(h.isFeatured) && (
                                      <span className="rounded bg-amber-100 text-amber-800 px-1.5 py-0.5 text-[10px] font-bold">
                                        ★ Featured
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs text-muted mt-0.5">
                                    {Number(h.starRating || 0)}★ · {cnt?.roomTypes ?? 0} room categories
                                  </div>
                                </td>
                                <td className="py-3.5 pr-4 text-muted text-xs">
                                  {String(h.city)}, {String(h.state)}
                                </td>
                                <td className="py-3.5 pr-4 text-xs font-medium text-charcoal">
                                  {String(h.category).replace(/_/g, ' ')}
                                </td>
                                <td className="py-3.5 pr-4 font-semibold text-forest">
                                  {formatInr(h.startingPrice as number)}
                                </td>
                                <td className="py-3.5 pr-4">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className={cn('inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider', statusCls)}>
                                      {status}
                                    </span>
                                    {h.isVisible === false && (
                                      <span className="inline-block rounded-md border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                                        Hidden
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3.5 text-right whitespace-nowrap">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => setEditingHotelId(String(h.id))}
                                      className="inline-flex items-center gap-1 rounded-md bg-forest px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-forest-light"
                                    >
                                      <Pencil className="h-3 w-3 text-amber-300" /> Edit All
                                    </button>
                                    {status !== 'APPROVED' && (
                                      <button
                                        type="button"
                                        disabled={pendingHotelId === String(h.id)}
                                        onClick={() =>
                                          hotelApprovalMut.mutate({
                                            id: String(h.id),
                                            label: `"${String(h.name)}" approved and is now live on the website.`,
                                            payload: { approvalStatus: 'APPROVED', isVisible: true },
                                          })
                                        }
                                        className="rounded-md border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 disabled:opacity-50"
                                      >
                                        {pendingHotelId === String(h.id)
                                          ? 'Saving...'
                                          : status === 'SUSPENDED'
                                            ? 'Reactivate'
                                            : 'Approve'}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      disabled={pendingHotelId === String(h.id)}
                                      onClick={() =>
                                        hotelApprovalMut.mutate({
                                          id: String(h.id),
                                          label: !h.isFeatured
                                            ? `"${String(h.name)}" marked as Featured.`
                                            : `"${String(h.name)}" removed from Featured.`,
                                          payload: {
                                            approvalStatus: status,
                                            isFeatured: !h.isFeatured,
                                            isVisible: Boolean(h.isVisible),
                                          },
                                        })
                                      }
                                      className={cn(
                                        'rounded-md border px-2.5 py-1.5 text-xs font-bold transition-colors disabled:opacity-50',
                                        h.isFeatured
                                          ? 'border-amber-400 bg-amber-100 text-amber-900 hover:bg-amber-200'
                                          : 'border-ivory-deep bg-white text-gold-dark hover:border-gold',
                                      )}
                                    >
                                      {h.isFeatured ? '★ Featured' : 'Feature'}
                                    </button>
                                    {status !== 'SUSPENDED' && (
                                      <button
                                        type="button"
                                        disabled={pendingHotelId === String(h.id)}
                                        onClick={() =>
                                          hotelApprovalMut.mutate({
                                            id: String(h.id),
                                            label: `"${String(h.name)}" suspended and hidden from the live website.`,
                                            payload: { approvalStatus: 'SUSPENDED', isVisible: false },
                                          })
                                        }
                                        className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                                      >
                                        {pendingHotelId === String(h.id) ? 'Saving...' : 'Suspend'}
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  {totalPages > 1 && (
                    <div className="pt-4 border-t border-ivory-deep flex items-center justify-between text-xs text-muted">
                      <span>
                        Page <strong className="text-forest">{safePage}</strong> of{' '}
                        <strong className="text-forest">{totalPages}</strong>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => setHotelPage((p) => Math.max(1, p - 1))}
                          className="btn-outline py-1.5 px-3 text-xs disabled:opacity-40"
                        >
                          Previous
                        </button>
                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => setHotelPage((p) => Math.min(totalPages, p + 1))}
                          className="btn-outline py-1.5 px-3 text-xs disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })()}

          {/* BOOKINGS */}
          {activeTab === 'bookings' && (
            <section className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-forest mb-4">All Bookings</h2>
              {bookings.length === 0 ? (
                <p className="text-sm text-muted py-10 text-center">No bookings created yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                      <tr>
                        <th className="py-3 pr-4">Code</th>
                        <th className="py-3 pr-4">Customer</th>
                        <th className="py-3 pr-4">Hotel</th>
                        <th className="py-3 pr-4">Total</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ivory-deep/70">
                      {bookings.map((b) => {
                        const hotel = b.hotel as { name?: string } | null;
                        const cust = b.customer as { user?: { fullName?: string } } | null;
                        return (
                          <tr key={String(b.id)}>
                            <td className="py-3.5 pr-4 font-mono text-xs font-semibold">{String(b.bookingCode)}</td>
                            <td className="py-3.5 pr-4">{cust?.user?.fullName || '-'}</td>
                            <td className="py-3.5 pr-4">{hotel?.name || '-'}</td>
                            <td className="py-3.5 pr-4 font-semibold">{formatInr(b.totalAmount as number)}</td>
                            <td className="py-3.5 pr-4"><span className="badge-gold">{String(b.status)}</span></td>
                            <td className="py-3.5 text-right">
                              <button
                                onClick={() => {
                                  setQuotationSource({ kind: 'booking', record: b });
                                  setActiveTab('quotations');
                                }}
                                className="inline-flex items-center gap-1 rounded-md bg-[#B85C32] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#9E4A25]"
                              >
                                <FileText className="h-3.5 w-3.5" /> Create Quotation
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* WEDDINGS, BANQUETS, PLANNERS & VENDORS */}
          {activeTab === 'weddings' && (() => {
            const activeEventHotelId = selectedEventHotelId || (hotels[0] ? String(hotels[0].id) : '');
            const activeEventHotel = hotels.find((h) => String(h.id) === activeEventHotelId);
            return (
              <div className="space-y-6">
                {/* Full Property Weddings, MICE & Events Studio */}
                <section className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-5">
                  <div className="rounded-xl bg-[#142C3E] text-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300 flex items-center gap-1.5">
                        <CalendarHeart className="h-3.5 w-3.5" /> Admin Weddings, MICE &amp; Events Studio
                      </p>
                      <h2 className="font-serif text-2xl font-bold text-white">
                        Configure Any Property&apos;s Venues, Services, Catering &amp; Packages
                      </h2>
                      <p className="text-xs text-ivory/80">
                        Manage Event Availability, Individual Venues (with full seating matrix), Wedding Services, Catering &amp; Per-Plate Pricing, Wedding Packages, and Corporate (MICE) facilities for every listed hotel.
                      </p>
                    </div>
                    <div className="w-full lg:w-80 shrink-0 space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-amber-200 block">
                        Select Property ({hotels.length})
                      </label>
                      <select
                        value={activeEventHotelId}
                        onChange={(e) => setSelectedEventHotelId(e.target.value)}
                        className="w-full rounded-lg border border-white/25 bg-white px-3 py-2.5 text-xs font-bold text-[#142C3E] focus:outline-none focus:ring-2 focus:ring-amber-300"
                      >
                        {hotels.map((h) => (
                          <option key={String(h.id)} value={String(h.id)}>
                            {String(h.name)} — {String(h.city)} ({Number(h.starRating || 0)}★)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {activeEventHotel ? (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ivory-deep pb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-serif text-lg font-bold text-forest">
                            {String(activeEventHotel.name)}
                          </span>
                          <span className="text-xs text-muted">
                            {String(activeEventHotel.city)}, {String(activeEventHotel.state)}
                          </span>
                          {Boolean(activeEventHotel.hasWeddingFacilities) && (
                            <span className="rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-[10px] font-bold text-rose-800">
                              Wedding Ready
                            </span>
                          )}
                          {Boolean(activeEventHotel.hasBanquetFacilities) && (
                            <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                              Banquet Ready
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingHotelId(String(activeEventHotel.id))}
                          className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center gap-1"
                        >
                          <Pencil className="h-3.5 w-3.5" /> Open Full Property Editor →
                        </button>
                      </div>

                      <HotelEventsManager key={activeEventHotelId} hotelId={activeEventHotelId} />
                    </div>
                  ) : (
                    <p className="text-sm text-muted text-center py-8">No hotels found. Add a property first to configure Weddings &amp; Events.</p>
                  )}
                </section>

                <div className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
                  <h2 className="font-serif text-xl font-bold text-forest mb-4">Wedding Venues ({weddings?.venues?.length ?? 0})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(weddings?.venues || []).map((v) => (
                    <div key={String(v.id)} className="rounded-lg bg-ivory border border-ivory-deep p-4 flex justify-between gap-3">
                      <div>
                        <p className="font-semibold text-forest">{String(v.name)}</p>
                        <p className="text-xs text-muted">{String(v.city)}, {String(v.state)} · {String(v.guestCapacityMin)}–{String(v.guestCapacityMax)} guests</p>
                      </div>
                      <span className="badge-gold h-fit">{String(v.style)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
                <h2 className="font-serif text-xl font-bold text-forest mb-4">Banquet Halls ({weddings?.banquets?.length ?? 0})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(weddings?.banquets || []).map((b) => (
                    <div key={String(b.id)} className="rounded-lg bg-ivory border border-ivory-deep p-4 flex justify-between gap-3">
                      <div>
                        <p className="font-semibold text-forest">{String(b.name)}</p>
                        <p className="text-xs text-muted">{String(b.city)} · {String(b.seatingCapacity)} seated</p>
                      </div>
                      <span className="font-semibold text-sm text-forest">{formatInr(b.startingPrice as number)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
                <h2 className="font-serif text-xl font-bold text-forest mb-4">Wedding Vendors ({weddings?.vendors?.length ?? 0})</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                      <tr>
                        <th className="py-2.5 pr-4">Business</th>
                        <th className="py-2.5 pr-4">Category</th>
                        <th className="py-2.5 pr-4">City</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ivory-deep/70">
                      {(weddings?.vendors || []).map((v) => (
                        <tr key={String(v.id)}>
                          <td className="py-3 pr-4 font-semibold text-forest">{String(v.businessName)}</td>
                          <td className="py-3 pr-4 text-xs">{String(v.category)}</td>
                          <td className="py-3 pr-4 text-muted">{String(v.baseCity)}</td>
                          <td className="py-3 pr-4"><span className="badge-gold">{String(v.approvalStatus)}</span></td>
                          <td className="py-3 text-right space-x-2">
                            <button onClick={() => vendorStatusMut.mutate({ id: String(v.id), status: 'APPROVED' })} className="text-xs font-bold text-emerald-800 hover:underline">Approve</button>
                            <button onClick={() => vendorStatusMut.mutate({ id: String(v.id), status: 'SUSPENDED' })} className="text-xs font-bold text-red-700 hover:underline">Suspend</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            );
          })()}

          {/* PARTNERS */}
          {activeTab === 'partners' && (
            <section className="space-y-5">
              <div className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-forest">
                    Business Owners &amp; Hotel Partners ({filteredPartners.length})
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Review partner logos, owner credentials, GST details, and manage every property linked to each business owner.
                  </p>
                </div>
              </div>

              {filteredPartners.length === 0 ? (
                <div className="bg-white border border-ivory-deep rounded-xl p-10 text-center text-sm text-muted shadow-sm">
                  No hotel partners registered yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredPartners.map((p) => {
                    const pUser = p.user as {
                      id?: string;
                      fullName?: string;
                      email?: string;
                      phone?: string | null;
                      avatarUrl?: string | null;
                      isEmailVerified?: boolean;
                    } | undefined;
                    const pHotels = (p.hotels as Array<Record<string, unknown>> | undefined) || [];
                    const pCount = (p._count as { hotels?: number } | undefined)?.hotels ?? pHotels.length;
                    const logoUrl = pUser?.avatarUrl || null;
                    const initials = String(p.businessName || pUser?.fullName || 'TM')
                      .trim()
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase() || '')
                      .join('') || 'TM';
                    const status = String(p.approvalStatus || 'PENDING_APPROVAL');

                    return (
                      <article
                        key={String(p.id)}
                        className="bg-white border border-ivory-deep rounded-2xl p-5 sm:p-6 shadow-sm hover:border-gold/50 transition-colors space-y-5"
                      >
                        {/* Partner Header */}
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="flex items-start sm:items-center gap-4 min-w-0">
                            {logoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={logoUrl}
                                alt={String(p.businessName)}
                                className="h-16 w-16 rounded-2xl object-cover border-2 border-gold/40 bg-ivory shrink-0 shadow-sm"
                              />
                            ) : (
                              <div className="h-16 w-16 rounded-2xl bg-[#142C3E] text-amber-300 border-2 border-gold/40 flex items-center justify-center font-serif text-xl font-bold shrink-0 shadow-sm">
                                {initials}
                              </div>
                            )}

                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-serif text-xl font-bold text-forest truncate">
                                  {String(p.businessName)}
                                </h3>
                                <span
                                  className={cn(
                                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border',
                                    status === 'APPROVED'
                                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                      : status === 'SUSPENDED' || status === 'REJECTED'
                                        ? 'bg-red-50 text-red-700 border-red-200'
                                        : 'bg-amber-50 text-amber-800 border-amber-200',
                                  )}
                                >
                                  {status.replace(/_/g, ' ')}
                                </span>
                                <span className="badge-gold text-[10px]">
                                  {pCount} {pCount === 1 ? 'Property' : 'Properties'}
                                </span>
                              </div>
                              <p className="text-xs text-charcoal font-medium">
                                Owner: <strong className="text-forest">{pUser?.fullName || '—'}</strong> · {pUser?.email || String(p.businessEmail || '')}
                                {(pUser?.phone || p.mobileNumber) ? ` · ${String(pUser?.phone || p.mobileNumber)}` : ''}
                              </p>
                              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
                                <span>{String(p.businessType || 'Hospitality Partner')}</span>
                                <span>· {String(p.city)}, {String(p.state)}</span>
                                <span>· Commission: <strong className="text-forest">{String(p.commissionRate ?? 12)}%</strong></span>
                                {Boolean(p.gstNumber) && (
                                  <span className="font-mono">· GST: {String(p.gstNumber)}</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {pUser?.id && (
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingUser({
                                    id: pUser.id,
                                    fullName: pUser.fullName,
                                    email: pUser.email,
                                    phone: pUser.phone,
                                    avatarUrl: pUser.avatarUrl,
                                    role: 'HOTEL_PARTNER',
                                    isEmailVerified: pUser.isEmailVerified,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-deep bg-ivory px-3 py-2 text-xs font-bold text-forest hover:border-gold"
                              >
                                <Eye className="h-3.5 w-3.5 text-gold-dark" /> Owner 360°
                              </button>
                            )}
                            {status !== 'APPROVED' && (
                              <button
                                type="button"
                                onClick={() => partnerStatusMut.mutate({ id: String(p.id), status: 'APPROVED' })}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3 py-2 text-xs font-bold text-white"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                              </button>
                            )}
                            {status !== 'SUSPENDED' && (
                              <button
                                type="button"
                                onClick={() => partnerStatusMut.mutate({ id: String(p.id), status: 'SUSPENDED' })}
                                className="rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 px-3 py-2 text-xs font-bold text-red-700"
                              >
                                Suspend
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Full Registered Business Details */}
                        <div className="border-t border-ivory-deep pt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
                          {/* Column 1: Business & Contact */}
                          <div className="rounded-xl bg-[#FAF8F4] border border-ivory-deep p-4 space-y-2.5 text-xs">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark border-b border-ivory-deep pb-1.5">
                              Registered Business Info
                            </p>
                            <div className="grid grid-cols-1 gap-1.5">
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">Owner</span>
                                <span className="font-semibold text-forest text-right">{pUser?.fullName || '—'}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">Business Email</span>
                                <span className="font-semibold text-charcoal text-right break-all">
                                  {String(p.businessEmail || pUser?.email || '—')}
                                </span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">Email Status</span>
                                <span className={cn('font-bold', pUser?.isEmailVerified ? 'text-emerald-700' : 'text-amber-700')}>
                                  {pUser?.isEmailVerified ? 'Verified ✓' : 'Pending'}
                                </span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">Business Type</span>
                                <span className="font-semibold text-charcoal text-right">{String(p.businessType || '—')}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">Mobile</span>
                                <span className="font-semibold text-charcoal text-right">
                                  {String(p.mobileNumber || pUser?.phone || '—')}
                                </span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">Website</span>
                                {p.website ? (
                                  <a
                                    href={String(p.website).startsWith('http') ? String(p.website) : `https://${String(p.website)}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="font-semibold text-teal-700 hover:underline text-right break-all"
                                  >
                                    {String(p.website)}
                                  </a>
                                ) : (
                                  <span className="text-muted">Not provided</span>
                                )}
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">Member Since</span>
                                <span className="font-semibold text-forest text-right">
                                  {p.createdAt
                                    ? new Date(String(p.createdAt)).toLocaleDateString('en-IN', {
                                        day: '2-digit',
                                        month: 'short',
                                        year: 'numeric',
                                      })
                                    : '—'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Column 2: Registered Address */}
                          <div className="rounded-xl bg-[#FAF8F4] border border-ivory-deep p-4 space-y-2.5 text-xs">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark border-b border-ivory-deep pb-1.5">
                              Registered Business Address
                            </p>
                            <div className="grid grid-cols-1 gap-1.5">
                              <div>
                                <span className="text-muted block text-[10px] uppercase">Street Address</span>
                                <span className="font-semibold text-charcoal">{String(p.businessAddress || '—')}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">City</span>
                                <span className="font-semibold text-charcoal">{String(p.city || '—')}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">State</span>
                                <span className="font-semibold text-charcoal">{String(p.state || '—')}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">PIN Code</span>
                                <span className="font-semibold text-charcoal font-mono">{String(p.pinCode || '—')}</span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">Country</span>
                                <span className="font-semibold text-charcoal">{String(p.country || 'India')}</span>
                              </div>
                            </div>
                          </div>

                          {/* Column 3: Tax & Compliance */}
                          <div className="rounded-xl bg-[#FAF8F4] border border-ivory-deep p-4 space-y-2.5 text-xs flex flex-col justify-between">
                            <div className="space-y-2.5">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark border-b border-ivory-deep pb-1.5">
                                Tax &amp; Compliance Documents
                              </p>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">GST Number</span>
                                <span className="font-semibold text-charcoal font-mono">
                                  {p.gstNumber ? String(p.gstNumber) : 'Not provided'}
                                </span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">PAN Number</span>
                                <span className="font-semibold text-charcoal font-mono">
                                  {p.panNumber ? String(p.panNumber) : 'Not provided'}
                                </span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">Commission Rate</span>
                                <span className="font-bold text-forest">{String(p.commissionRate ?? 12)}%</span>
                              </div>
                              {Boolean(p.documentUrl) && (
                                <a
                                  href={String(p.documentUrl)}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-bold text-teal-700 hover:underline pt-1"
                                >
                                  View Uploaded Document ↗
                                </a>
                              )}
                            </div>
                            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-900 flex items-center gap-1.5 mt-2">
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                              {p.declaredTerms !== false
                                ? 'Business declaration accepted during onboarding.'
                                : 'Business declaration pending.'}
                            </div>
                          </div>
                        </div>

                        {/* Partner Properties Grid */}
                        <div className="border-t border-ivory-deep pt-4">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-muted mb-3">
                            Properties Managed by {String(p.businessName)} ({pHotels.length})
                          </p>
                          {pHotels.length === 0 ? (
                            <p className="text-xs text-muted italic bg-[#FAF8F4] border border-ivory-deep rounded-xl px-4 py-3">
                              No properties submitted by this business owner yet.
                            </p>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                              {pHotels.map((h) => {
                                const cover = (h.images as Array<{ url?: string }> | undefined)?.[0]?.url;
                                const hStatus = String(h.approvalStatus || 'PENDING_APPROVAL');
                                const hCounts = (h._count as {
                                  roomTypes?: number;
                                  images?: number;
                                  documents?: number;
                                  reviews?: number;
                                  enquiries?: number;
                                  bookings?: number;
                                } | undefined) || {};
                                return (
                                  <div
                                    key={String(h.id)}
                                    onClick={() => setEditingHotelId(String(h.id))}
                                    className="cursor-pointer rounded-xl border border-ivory-deep bg-[#FAF8F4] p-3.5 space-y-2.5 hover:border-gold hover:bg-white transition-all shadow-sm"
                                  >
                                    <div className="flex items-start gap-3 min-w-0">
                                      {cover ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                          src={cover}
                                          alt={String(h.name)}
                                          className="h-14 w-20 rounded-lg object-cover border border-ivory-deep shrink-0"
                                        />
                                      ) : (
                                        <div className="h-14 w-20 rounded-lg bg-white border border-ivory-deep flex items-center justify-center text-muted shrink-0">
                                          <Hotel className="h-4 w-4" />
                                        </div>
                                      )}
                                      <div className="min-w-0 flex-1 space-y-0.5">
                                        <p className="font-bold text-sm text-forest truncate">{String(h.name)}</p>
                                        <p className="text-[11px] text-muted truncate">
                                          {String(h.category || 'Hotel').replace(/_/g, ' ')} · {String(h.city)}, {String(h.state)}
                                        </p>
                                        <p className="text-[11px] font-semibold text-charcoal">
                                          {Number(h.starRating || 0)}★ · {h.startingPrice ? formatInr(h.startingPrice as number) : 'On Request'}
                                          {h.gstRate ? ` · GST ${String(h.gstRate)}%` : ''}
                                        </p>
                                        <div className="flex flex-wrap gap-1 pt-0.5">
                                          <span
                                            className={cn(
                                              'inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase border',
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
                                            <span className="inline-block rounded px-1.5 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                                              ★ Featured
                                            </span>
                                          )}
                                          {Boolean(h.hasWeddingFacilities) && (
                                            <span className="inline-block rounded px-1.5 py-0.5 text-[9px] font-bold bg-rose-50 text-rose-800 border border-rose-200">
                                              Wedding
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex flex-wrap gap-1 text-[10px] font-semibold text-charcoal border-t border-ivory-deep/70 pt-2">
                                      <span className="rounded bg-white border border-ivory-deep px-1.5 py-0.5">{hCounts.roomTypes ?? 0} Rooms</span>
                                      <span className="rounded bg-white border border-ivory-deep px-1.5 py-0.5">{hCounts.images ?? 0} Photos</span>
                                      <span className="rounded bg-white border border-ivory-deep px-1.5 py-0.5">{hCounts.documents ?? 0} Docs</span>
                                      <span className="rounded bg-white border border-ivory-deep px-1.5 py-0.5">{hCounts.reviews ?? 0} Reviews</span>
                                      <span className="rounded bg-white border border-ivory-deep px-1.5 py-0.5">{hCounts.enquiries ?? 0} Enquiries</span>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 pt-1">
                                      <Link
                                        href={`/hotels/${String(h.slug)}`}
                                        target="_blank"
                                        onClick={(e) => e.stopPropagation()}
                                        className="text-[11px] font-bold text-teal-700 hover:underline"
                                      >
                                        Live Page ↗
                                      </Link>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setEditingHotelId(String(h.id));
                                        }}
                                        className="rounded-md bg-forest px-3 py-1.5 text-[11px] font-bold text-white hover:bg-forest-light shrink-0"
                                      >
                                        View / Edit All Data →
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* ALL USERS — SEPARATED BY ROLE CATEGORY */}
          {activeTab === 'users' && (
            <AdminUsersDirectory
              users={users}
              onSelectUser={(u) => setEditingUser(u)}
              actionMsg={userActionMsg}
              onDismissMsg={() => setUserActionMsg(null)}
            />
          )}

          {/* REVIEWS MODERATION */}
          {activeTab === 'reviews' && (
            <section className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-forest mb-4">Guest Reviews Moderation</h2>
              {reviews.length === 0 ? (
                <p className="text-sm text-muted py-10 text-center">No guest reviews submitted yet.</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r) => {
                    const hotel = r.hotel as { name?: string } | null;
                    return (
                      <div key={String(r.id)} className="rounded-xl bg-ivory border border-ivory-deep p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold text-forest">{String(r.authorName)}</span>
                            <span className="text-xs text-gold-dark font-semibold">★ {String(r.rating)}/5</span>
                            <span className="text-xs text-muted">· {hotel?.name || '-'}</span>
                          </div>
                          <p className="text-sm text-charcoal">{String(r.comment)}</p>
                        </div>
                        <button
                          onClick={() => reviewMut.mutate({ id: String(r.id), isApproved: !r.isApproved })}
                          className={cn(
                            'rounded-md px-3 py-1.5 text-xs font-bold shrink-0',
                            r.isApproved ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-700 text-white',
                          )}
                        >
                          {r.isApproved ? 'Hide Review' : 'Approve Review'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}

          {/* COMMISSIONS */}
          {activeTab === 'commissions' && (
            <section className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-forest mb-4">Commission &amp; Settlement Ledger</h2>
              {commissions.length === 0 ? (
                <p className="text-sm text-muted py-10 text-center">No booking commissions recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                      <tr>
                        <th className="py-3 pr-4">Gross</th>
                        <th className="py-3 pr-4">Rate</th>
                        <th className="py-3 pr-4">Commission</th>
                        <th className="py-3 pr-4">Hotel Payable</th>
                        <th className="py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ivory-deep/70">
                      {commissions.map((c) => (
                        <tr key={String(c.id)}>
                          <td className="py-3.5 pr-4">{formatInr(c.grossAmount as number)}</td>
                          <td className="py-3.5 pr-4">{String(c.commissionRate)}%</td>
                          <td className="py-3.5 pr-4 font-semibold">{formatInr(c.commissionAmount as number)}</td>
                          <td className="py-3.5 pr-4">{formatInr(c.hotelPayable as number)}</td>
                          <td className="py-3.5"><span className="badge-gold">{String(c.settlementStatus)}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {/* SETTINGS, SEO & AUDIT LOGS */}
          {/* SEO AUDIT */}
          {activeTab === 'seo-audit' && (
            <AdminSeoAuditPanel
              hotels={hotels}
              onEditHotelSeo={(id) => setEditingHotelId(id)}
            />
          )}

          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Platform Defaults */}
              <div className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm space-y-4">
                <h2 className="font-serif text-xl font-bold text-forest">Platform Configuration</h2>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg bg-ivory p-3.5 border border-ivory-deep">
                    <span className="text-xs text-muted">Default Commission</span>
                    <p className="font-bold text-forest text-lg">{settings?.defaults.commissionRate ?? 12}%</p>
                  </div>
                  <div className="rounded-lg bg-ivory p-3.5 border border-ivory-deep">
                    <span className="text-xs text-muted">Default GST Rate</span>
                    <p className="font-bold text-forest text-lg">{settings?.defaults.gstRate ?? 12}%</p>
                  </div>
                  <div className="rounded-lg bg-ivory p-3.5 border border-ivory-deep">
                    <span className="text-xs text-muted">OTP Expiry</span>
                    <p className="font-bold text-forest text-lg">{settings?.defaults.otpExpiryMinutes ?? 10} mins</p>
                  </div>
                  <div className="rounded-lg bg-ivory p-3.5 border border-ivory-deep">
                    <span className="text-xs text-muted">SMTP Email Status</span>
                    <p className={cn('font-bold text-sm mt-1', settings?.defaults.smtpConfigured ? 'text-emerald-800' : 'text-amber-700')}>
                      {settings?.defaults.smtpConfigured ? 'Connected' : 'Dev Log Mode'}
                    </p>
                  </div>
                </div>
                {settings?.defaults.smtpUser && (
                  <p className="text-xs text-muted">
                    Sender email: <strong className="text-forest">{settings.defaults.smtpUser}</strong>
                  </p>
                )}
              </div>

              {/* SEO Metadata Editor */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  seoMut.mutate();
                }}
                className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm space-y-3"
              >
                <h2 className="font-serif text-xl font-bold text-forest">SEO Metadata Manager</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="label-luxury">Page Key</label>
                    <input value={seoPageKey} onChange={(e) => setSeoPageKey(e.target.value)} className="input-luxury h-10 text-xs" placeholder="home, hotels, weddings" />
                  </div>
                  <div>
                    <label className="label-luxury">Keywords (comma-separated)</label>
                    <input value={seoKeywords} onChange={(e) => setSeoKeywords(e.target.value)} className="input-luxury h-10 text-xs" placeholder="hotels in puri, odisha resorts" />
                  </div>
                </div>
                <div>
                  <label className="label-luxury">Meta Title</label>
                  <input required value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className="input-luxury h-10 text-xs" placeholder="Hotel Travel Mitra | Luxury Hotels in Odisha" />
                </div>
                <div>
                  <label className="label-luxury">Meta Description</label>
                  <textarea required rows={2} value={seoDesc} onChange={(e) => setSeoDesc(e.target.value)} className="input-luxury text-xs" />
                </div>
                {seoMsg && <p className="text-xs font-semibold text-emerald-800">{seoMsg}</p>}
                <button type="submit" disabled={seoMut.isPending} className="btn-gold h-10 px-5 text-xs uppercase tracking-wider">
                  <Save className="h-3.5 w-3.5" /> Save SEO Setting
                </button>
              </form>

              {/* Recent Audit Logs */}
              <div className="xl:col-span-2 bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
                <h2 className="font-serif text-xl font-bold text-forest flex items-center gap-2 mb-4">
                  <Activity className="h-5 w-5 text-gold-dark" /> Security &amp; Audit Logs
                </h2>
                {auditLogs.length === 0 ? (
                  <p className="text-sm text-muted py-6 text-center">No audit events logged yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="uppercase tracking-wider text-muted border-b border-ivory-deep">
                        <tr>
                          <th className="py-2.5 pr-4">Action</th>
                          <th className="py-2.5 pr-4">Entity</th>
                          <th className="py-2.5 pr-4">Actor</th>
                          <th className="py-2.5">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-ivory-deep/70">
                        {auditLogs.map((log) => {
                          const actor = log.user as { fullName?: string; email?: string } | null;
                          return (
                            <tr key={String(log.id)}>
                              <td className="py-2.5 pr-4 font-mono font-semibold text-forest">{String(log.action)}</td>
                              <td className="py-2.5 pr-4">{String(log.entity)}</td>
                              <td className="py-2.5 pr-4 text-muted">{actor?.email || 'System'}</td>
                              <td className="py-2.5 text-muted">{new Date(String(log.createdAt)).toLocaleString('en-IN')}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <EnquiryDetailDrawer
        enquiry={selectedEnquiry}
        onClose={() => setSelectedEnquiry(null)}
        isAdmin
        onStatusChange={(id, leadStatus) => leadStatusMut.mutate({ id, leadStatus })}
        onAddNote={handleAddNote}
        onConvertToQuotation={(enq) => {
          setSelectedEnquiry(null);
          setQuotationSource({ kind: 'enquiry', record: enq });
          setActiveTab('quotations');
        }}
      />

      <HotelEditDrawer
        hotelId={editingHotelId}
        onClose={() => setEditingHotelId(null)}
        isAdmin
      />

      <AdminUserEditDrawer
        user={editingUser}
        onClose={() => setEditingUser(null)}
        onSaved={(msg) => setUserActionMsg(msg)}
        onEditHotel={(hotelId) => {
          setEditingUser(null);
          setEditingHotelId(hotelId);
        }}
      />

      <AdminCreateModal
        initialTab={createModalTab}
        onClose={() => setCreateModalTab(null)}
        onCreated={(msg) => {
          if (createModalTab === 'user') setUserActionMsg(msg);
          if (createModalTab === 'hotel') setHotelActionMsg({ type: 'success', text: msg });
        }}
      />
    </div>
  );
}
