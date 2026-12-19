'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BedDouble,
  Building2,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  Eye,
  Inbox,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  User,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { catalogService, dashboardService } from '@/services/catalog.service';
import { authService } from '@/services/auth.service';
import { clearStoredSession } from '@/services/api-client';
import { cn, formatInr } from '@/lib/utils';
import { TravelMitraLogo } from '@/components/TravelMitraLogo';
import { EnquiryDetailDrawer } from '@/components/EnquiryDetailDrawer';
import { HotelEditDrawer } from '@/components/HotelEditDrawer';
import { HotelFullForm } from '@/components/HotelFullForm';
import { PropertyOnboardingWizard } from '@/components/PropertyOnboardingWizard';
import { AvatarUploader } from '@/components/AvatarUploader';
import { PartnerProfileTab } from '@/components/PartnerProfileTab';
import { SupportTicketForm } from '@/components/SupportTicketForm';
import { HotelEventsManager } from '@/components/HotelEventsManager';
import { CalendarHeart, Headphones } from 'lucide-react';

type PartnerTab = 'overview' | 'properties' | 'events' | 'enquiries' | 'add' | 'profile' | 'support';

export default function PartnerDashboardPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState<PartnerTab>('overview');
  const [selectedEventHotelId, setSelectedEventHotelId] = useState<string>('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const syncTab = () => {
      const t = new URLSearchParams(window.location.search).get('tab') as PartnerTab | null;
      if (t && ['overview', 'properties', 'events', 'enquiries', 'add', 'profile', 'support'].includes(t)) {
        setActiveTab(t);
      } else {
        setActiveTab('overview');
      }
    };
    syncTab();
    const onTabEvent = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail as PartnerTab | undefined;
      if (detail && ['overview', 'properties', 'events', 'enquiries', 'add', 'profile', 'support'].includes(detail)) {
        setActiveTab(detail);
      }
    };
    window.addEventListener('popstate', syncTab);
    window.addEventListener('tm-dashboard-tab', onTabEvent);
    return () => {
      window.removeEventListener('popstate', syncTab);
      window.removeEventListener('tm-dashboard-tab', onTabEvent);
    };
  }, []);

  useEffect(() => {
    const validTabs: PartnerTab[] = ['overview', 'properties', 'events', 'enquiries', 'add', 'profile', 'support'];
    const tabParam = new URLSearchParams(window.location.search).get('tab') as PartnerTab | null;
    if (tabParam && validTabs.includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, []);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [editingHotelId, setEditingHotelId] = useState<string | null>(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Record<string, unknown> | null>(null);

  // Add Property state
  const [name, setName] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [category, setCategory] = useState('LUXURY_HOTEL');
  const [starRating, setStarRating] = useState('4');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('Odisha');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [startingPrice, setStartingPrice] = useState('');
  const [description, setDescription] = useState('');
  const [hasWedding, setHasWedding] = useState(false);
  const [hasBanquet, setHasBanquet] = useState(false);
  const [addMsg, setAddMsg] = useState<string | null>(null);
  const [addErr, setAddErr] = useState<string | null>(null);

  const { data: overviewRes, isError } = useQuery({
    queryKey: ['partner-overview'],
    queryFn: () => dashboardService.getPartnerOverview(),
  });
  const { data: hotelsRes } = useQuery({
    queryKey: ['partner-hotels'],
    queryFn: () => dashboardService.getPartnerHotels(),
  });
  const { data: enquiriesRes } = useQuery({
    queryKey: ['partner-enquiries'],
    queryFn: () => dashboardService.getPartnerEnquiries(),
  });
  const { data: destinationsRes } = useQuery({
    queryKey: ['destinations'],
    queryFn: () => catalogService.getDestinations(),
    enabled: activeTab === 'add',
  });
  const { data: meRes } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => authService.getMe(),
  });
  const meUser = meRes?.user as { fullName?: string; avatarUrl?: string | null } | undefined;

  const createMut = useMutation({
    mutationFn: () =>
      dashboardService.createHotel({
        name,
        destinationId,
        category,
        starRating: Number(starRating),
        city,
        state: stateVal,
        address,
        pinCode,
        startingPrice: Number(startingPrice) || 0,
        description,
        hasWeddingFacilities: hasWedding,
        hasBanquetFacilities: hasBanquet,
      }),
    onSuccess: () => {
      setAddMsg('Property submitted for admin review.');
      setAddErr(null);
      setName('');
      setCity('');
      setAddress('');
      setPinCode('');
      setStartingPrice('');
      setDescription('');
      qc.invalidateQueries({ queryKey: ['partner-hotels'] });
      qc.invalidateQueries({ queryKey: ['partner-overview'] });
    },
    onError: (e) => {
      setAddErr((e as Error).message);
      setAddMsg(null);
    },
  });

  if (isError) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-6">
        <div className="bg-white border border-ivory-deep rounded-2xl p-10 text-center max-w-md w-full shadow-luxury">
          <Building2 className="h-12 w-12 text-gold-dark mx-auto mb-3" />
          <h1 className="font-serif text-3xl font-bold text-forest">Partner Access Required</h1>
          <p className="mt-2 text-sm text-muted">
            Sign in with a verified Hotel Partner account to manage your properties, rooms, and lobby gallery.
          </p>
          <button onClick={() => router.push('/login')} className="btn-gold mt-6 w-full">
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  const stats = (overviewRes?.data || {}) as Record<string, unknown>;
  const partnerInfo = (stats.partner || {}) as { businessName?: string; approvalStatus?: string };
  const hotels = hotelsRes?.data || [];
  const enquiries = enquiriesRes?.data || [];

  const NAV_ITEMS: { id: PartnerTab; label: string; shortLabel: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Overview', shortLabel: 'Home', icon: LayoutDashboard },
    { id: 'properties', label: 'My Properties', shortLabel: 'Hotels', icon: Building2, count: hotels.length },
    { id: 'events', label: 'Weddings & Events', shortLabel: 'Events', icon: CalendarHeart },
    { id: 'enquiries', label: 'Enquiries', shortLabel: 'Leads', icon: Inbox, count: enquiries.length },
    { id: 'add', label: 'Add New Property', shortLabel: 'Add', icon: Plus },
    { id: 'profile', label: 'Business Profile', shortLabel: 'Profile', icon: User },
    { id: 'support', label: 'Partner Support', shortLabel: 'Support', icon: Headphones },
  ];

  const Sidebar = (
    <div className="flex flex-col h-full bg-forest-dark text-white">
      <div className="px-5 py-6 border-b border-white/10">
        <TravelMitraLogo variant="dark" compact />
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-white/10 p-2.5">
          <div className="h-10 w-10 rounded-xl bg-gold text-white font-serif text-lg font-bold flex items-center justify-center shrink-0 overflow-hidden ring-1 ring-gold/50">
            {meUser?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={meUser.avatarUrl}
                alt={partnerInfo.businessName || 'Business Logo'}
                className="h-full w-full object-cover"
              />
            ) : (
              (partnerInfo.businessName || meUser?.fullName || 'HP').charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">
              {partnerInfo.businessName || 'Hotel Partner'}
            </p>
            {partnerInfo.approvalStatus && (
              <span className="inline-block mt-0.5 rounded-full bg-gold/20 border border-gold/50 px-2 py-0 text-[9px] font-bold uppercase tracking-widest text-amber-300">
                {partnerInfo.approvalStatus}
              </span>
            )}
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1.5">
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
                'w-full flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all',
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
                <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', active ? 'bg-white/25' : 'bg-white/10 text-amber-300')}>
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-1.5">
        <Link href="/" className="w-full flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold text-ivory/90 hover:bg-white/10">
          <ExternalLink className="h-4 w-4 text-amber-300" /> View Live Website
        </Link>
        <button
          onClick={() => {
            clearStoredSession();
            router.push('/login');
          }}
          className="w-full flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold text-ivory/90 hover:bg-red-500/80"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F2EC] flex">
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">{Sidebar}</aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            <button onClick={() => setMobileNavOpen(false)} className="absolute right-3 top-4 p-1.5 rounded-md bg-white/10 text-white">
              <X className="h-5 w-5" />
            </button>
            {Sidebar}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-ivory-deep px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileNavOpen(true)} className="lg:hidden p-2 rounded-md border border-ivory-deep text-forest">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="font-serif text-lg sm:text-xl font-bold text-forest">
              {NAV_ITEMS.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>
          <button onClick={() => setActiveTab('add')} className="btn-gold py-1.5 px-4 text-xs">
            <Plus className="h-4 w-4" /> Add Property
          </button>
        </header>

        <main className="p-5 sm:p-8 space-y-6 flex-1 max-w-6xl w-full pb-24 lg:pb-10">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: 'Total Hotels', value: String(stats.totalHotels ?? 0), icon: Building2 },
                  { label: 'Room Categories', value: String(stats.totalRooms ?? 0), icon: BedDouble },
                  { label: 'Enquiries', value: String(stats.totalEnquiries ?? 0), icon: Inbox },
                  { label: 'Confirmed', value: String(stats.confirmedBookings ?? 0), icon: CalendarCheck },
                  { label: 'Payable Revenue', value: formatInr(stats.totalPayableRevenue as number), icon: IndianRupee },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="bg-white border border-ivory-deep rounded-xl p-5 shadow-sm">
                      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-muted mb-2">
                        <span>{kpi.label}</span>
                        <Icon className="h-4 w-4 text-gold-dark" />
                      </div>
                      <p className="font-serif text-2xl font-bold text-forest">{kpi.value}</p>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
                <AvatarUploader
                  avatarUrl={meUser?.avatarUrl}
                  name={partnerInfo.businessName || meUser?.fullName}
                  label="Business Logo / Owner Photo"
                  hint="Displayed in your Partner Portal sidebar and account header · Square JPG, PNG or WEBP · Max 5 MB"
                  shape="rounded"
                />
              </div>

              <div className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-serif text-xl font-bold text-forest">Manage Your Properties</h2>
                  <button onClick={() => setActiveTab('properties')} className="text-xs font-bold text-gold-dark hover:underline">
                    View All →
                  </button>
                </div>
                {hotels.length === 0 ? (
                  <p className="text-sm text-muted py-6 text-center">No properties added yet. Click Add Property to get started.</p>
                ) : (
                  <div className="space-y-3">
                    {hotels.map((h) => (
                      <div key={h.id} className="rounded-lg bg-ivory border border-ivory-deep p-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="font-bold text-forest">{h.name}</p>
                          <p className="text-xs text-muted">{h.city}, {h.state} · {h._count?.roomTypes ?? 0} room categories</p>
                        </div>
                        <button
                          onClick={() => setEditingHotelId(h.id)}
                          className="inline-flex items-center gap-1.5 rounded-md bg-forest px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <Pencil className="h-3.5 w-3.5 text-amber-300" /> Edit / Rooms / Lobby
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'properties' && (
            <section className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-forest mb-4">My Properties, Rooms &amp; Lobby Gallery</h2>
              {hotels.length === 0 ? (
                <p className="text-sm text-muted py-10 text-center">No properties listed yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                      <tr>
                        <th className="py-3 pr-4">Property</th>
                        <th className="py-3 pr-4">Location</th>
                        <th className="py-3 pr-4">Rooms</th>
                        <th className="py-3 pr-4">Enquiries</th>
                        <th className="py-3 text-right">Manage</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ivory-deep/70">
                      {hotels.map((h) => (
                        <tr key={h.id}>
                          <td className="py-3.5 pr-4 font-semibold text-forest">{h.name}</td>
                          <td className="py-3.5 pr-4 text-muted">{h.city}, {h.state}</td>
                          <td className="py-3.5 pr-4">{h._count?.roomTypes ?? 0}</td>
                          <td className="py-3.5 pr-4">{h._count?.enquiries ?? 0}</td>
                          <td className="py-3.5 text-right">
                            <button
                              onClick={() => setEditingHotelId(h.id)}
                              className="inline-flex items-center gap-1 rounded-md bg-forest px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              <Pencil className="h-3.5 w-3.5 text-amber-300" /> Edit / Rooms / Lobby
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === 'enquiries' && (
            <section className="bg-white border border-ivory-deep rounded-xl p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-forest mb-4">Property Enquiries</h2>
              {enquiries.length === 0 ? (
                <p className="text-sm text-muted py-10 text-center">No booking enquiries assigned to your properties yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-[11px] uppercase tracking-wider text-muted border-b border-ivory-deep">
                      <tr>
                        <th className="py-3 pr-4">Reference</th>
                        <th className="py-3 pr-4">Type</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ivory-deep/70">
                      {enquiries.map((enq) => (
                        <tr key={String(enq.id)}>
                          <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-forest">{String(enq.referenceCode)}</td>
                          <td className="py-3.5 pr-4">{String(enq.type)}</td>
                          <td className="py-3.5 pr-4"><span className="badge-gold">{String(enq.leadStatus)}</span></td>
                          <td className="py-3.5 text-right">
                            <button onClick={() => setSelectedEnquiry(enq)} className="inline-flex items-center gap-1 rounded-md bg-forest px-3 py-1.5 text-xs font-semibold text-white">
                              <Eye className="h-3.5 w-3.5 text-amber-300" /> View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {activeTab === 'add' && (
            <div className="space-y-6">
              <PropertyOnboardingWizard
                mode="partner"
                onComplete={() => setActiveTab('properties')}
              />
            </div>
          )}

          {activeTab === 'events' && (() => {
            const activeEventHotelId = selectedEventHotelId || (hotels[0] ? String(hotels[0].id) : '');
            return (
              <div className="space-y-5">
                <div className="bg-white border border-ivory-deep rounded-2xl p-6 shadow-sm space-y-5">
                  <div className="rounded-xl bg-[#142C3E] text-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-300 flex items-center gap-1.5">
                        <CalendarHeart className="h-3.5 w-3.5" /> Partner Weddings, MICE &amp; Events Studio
                      </p>
                      <h2 className="font-serif text-2xl font-bold text-white">
                        Manage Your Venues, Services, Catering &amp; Packages
                      </h2>
                      <p className="text-xs text-ivory/80">
                        Configure event availability, individual lawns/banquets, seating capacities, wedding services, catering rates, packages, and corporate facilities for each of your properties.
                      </p>
                    </div>
                    {hotels.length > 0 && (
                      <div className="w-full lg:w-80 shrink-0">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-amber-200 block mb-1">
                          Select Your Property ({hotels.length})
                        </label>
                        <select
                          value={activeEventHotelId}
                          onChange={(e) => setSelectedEventHotelId(e.target.value)}
                          className="w-full rounded-lg border border-white/25 bg-white px-3 py-2.5 text-xs font-bold text-[#142C3E]"
                        >
                          {hotels.map((h) => (
                            <option key={String(h.id)} value={String(h.id)}>
                              {String(h.name)} — {String(h.city)}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                  {activeEventHotelId ? (
                    <HotelEventsManager key={activeEventHotelId} hotelId={activeEventHotelId} />
                  ) : (
                    <p className="text-sm text-muted text-center py-8">
                      Add a property first in <strong>Add New Property</strong> to configure Weddings &amp; Events.
                    </p>
                  )}
                </div>
              </div>
            );
          })()}

          {activeTab === 'profile' && (
            <PartnerProfileTab
              partner={partnerInfo as Record<string, unknown>}
            />
          )}

          {activeTab === 'support' && (
            <div className="space-y-6 max-w-4xl">
              <div className="bg-white border border-ivory-deep rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-forest">Partner Support &amp; Contact Desk</h2>
                  <p className="text-xs text-muted mt-1">
                    Separate priority channel exclusively for Hotel Travel Mitra hotel &amp; venue partners. All details are emailed to our partner operations team and an auto-confirmation is sent to your email.
                  </p>
                </div>
                <SupportTicketForm
                  desk="PARTNER"
                  defaults={{
                    contactName: meUser?.fullName || '',
                    contactEmail: String((partnerInfo as { businessEmail?: string }).businessEmail || ''),
                    contactPhone: String((partnerInfo as { mobileNumber?: string }).mobileNumber || ''),
                    businessName: partnerInfo.businessName || '',
                  }}
                  partnerHotels={hotels.map((h) => ({
                    id: String(h.id),
                    name: String(h.name),
                  }))}
                />
              </div>
            </div>
          )}
        </main>

        {/* Business Owner Desktop Footer Navigation */}
        <footer className="hidden lg:flex items-center justify-between border-t border-ivory-deep bg-white px-8 py-4 text-xs text-muted">
          <div className="flex items-center gap-5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  'font-semibold transition-colors hover:text-gold-dark',
                  activeTab === item.id ? 'text-forest underline underline-offset-4' : 'text-muted',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <Link href="/contact" className="hover:text-forest font-medium">Partner Support</Link>
            <Link href="/" className="hover:text-forest font-medium">Live Website</Link>
            <span className="text-ivory-deep">|</span>
            <span>Hotel Travel Mitra Partner Portal</span>
          </div>
        </footer>
      </div>

      {/* Business Owner Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Partner portal navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-forest-dark border-t border-gold/30 shadow-[0_-8px_24px_rgba(0,0,0,0.18)] grid grid-cols-5 h-16"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={cn(
                'relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors',
                active ? 'text-amber-300' : 'text-ivory/80',
              )}
            >
              {active && (
                <span className="absolute top-0 left-3 right-3 h-[2.5px] rounded-b-full bg-amber-300" />
              )}
              <Icon className="h-4 w-4" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <HotelEditDrawer hotelId={editingHotelId} onClose={() => setEditingHotelId(null)} />
      <EnquiryDetailDrawer enquiry={selectedEnquiry} onClose={() => setSelectedEnquiry(null)} />
    </div>
  );
}
