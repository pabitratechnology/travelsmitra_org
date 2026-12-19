'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Building2,
  CalendarCheck,
  ChevronDown,
  ClipboardList,
  Headphones,
  Hotel,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu,
  Palmtree,
  PartyPopper,
  PhoneCall,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { clearStoredSession } from '@/services/api-client';
import { TravelMitraLogo } from '@/components/TravelMitraLogo';

type DropdownItem = {
  label: string;
  desc: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

const NAV_LINKS: Array<{
  href: string;
  label: string;
  dropdown?: {
    items: DropdownItem[];
    promo: { eyebrow: string; title: string; cta: string; href: string };
  };
}> = [
  {
    href: '/hotels',
    label: 'Hotels',
    dropdown: {
      items: [
        { label: 'All Hotels & Resorts', desc: 'Browse our complete catalog', href: '/hotels', icon: Hotel },
        { label: 'Puri Beach Resorts', desc: 'Oceanfront & Marine Drive stays', href: '/hotels?destination=puri', icon: Palmtree },
        { label: 'Bhubaneswar Hotels', desc: '5-star, business & family stays', href: '/hotels?destination=bhubaneswar', icon: Building2 },
        { label: 'Chilika & Konark', desc: 'Lagoon & heritage sanctuaries', href: '/hotels?destination=chilika', icon: Landmark },
      ],
      promo: {
        eyebrow: 'Verified Catalog',
        title: 'Direct property checks before every confirmation.',
        cta: 'Explore 500+ Guides',
        href: '/sitemap-html',
      },
    },
  },
  {
    href: '/weddings',
    label: 'Weddings',
    dropdown: {
      items: [
        { label: 'Destination Weddings', desc: 'Beach, palace & lagoon venues', href: '/weddings', icon: Sparkles },
        { label: 'Banquet Halls', desc: 'Receptions & grand ballrooms', href: '/banquets', icon: PartyPopper },
        { label: 'Planners & Vendors', desc: 'Decor, catering & photography', href: '/vendors', icon: Users },
      ],
      promo: {
        eyebrow: 'Room Blocks',
        title: 'Negotiated guest room blocks & event planning under one desk.',
        cta: 'Request Wedding Quote',
        href: '/weddings',
      },
    },
  },
  { href: '/banquets', label: 'Banquets' },
  { href: '/vendors', label: 'Vendors' },
  { href: '/about', label: 'About' },
];

type SessionUser = {
  fullName?: string;
  email?: string;
  role?: string;
  avatarUrl?: string | null;
};

function getRoleMeta(role?: string) {
  switch (role) {
    case 'SUPER_ADMIN':
      return { label: 'Super Admin', href: '/dashboard/admin' };
    case 'ADMIN':
      return { label: 'Admin', href: '/dashboard/admin' };
    case 'OPERATIONS_MANAGER':
      return { label: 'Operations Manager', href: '/dashboard/admin' };
    case 'SALES_EXECUTIVE':
      return { label: 'Sales Executive', href: '/dashboard/admin' };
    case 'HOTEL_PARTNER':
      return { label: 'Hotel Partner', href: '/dashboard/partner' };
    case 'WEDDING_VENDOR':
      return { label: 'Vendor Partner', href: '/dashboard' };
    default:
      return { label: 'Mitra Member', href: '/dashboard' };
  }
}

function getAccountMenuLinks(role?: string) {
  if (role === 'HOTEL_PARTNER') {
    return [
      { href: '/dashboard/partner?tab=overview', label: 'Partner Overview', icon: LayoutDashboard },
      { href: '/dashboard/partner?tab=properties', label: 'My Properties', icon: Building2 },
      { href: '/dashboard/partner?tab=events', label: 'Weddings & Events', icon: PartyPopper },
      { href: '/dashboard/partner?tab=enquiries', label: 'Property Enquiries', icon: ClipboardList },
      { href: '/dashboard/partner?tab=add', label: 'Add New Property', icon: Plus },
      { href: '/dashboard/partner?tab=profile', label: 'Business Profile', icon: User },
      { href: '/dashboard/partner?tab=support', label: 'Partner Support', icon: Headphones },
    ];
  }
  if (role === 'SUPER_ADMIN') {
    return [
      { href: '/dashboard/admin?tab=overview', label: 'Executive Overview', icon: LayoutDashboard },
      { href: '/dashboard/admin?tab=analytics', label: 'Analytics & Revenue', icon: BarChart3 },
      { href: '/dashboard/admin?tab=hotels', label: 'Hotels & Properties', icon: Hotel },
      { href: '/dashboard/admin?tab=partners', label: 'Business Owners & Logos', icon: Building2 },
      { href: '/dashboard/admin?tab=users', label: 'All Users & Roles', icon: Users },
      { href: '/dashboard/admin?tab=user-support', label: 'User Support Desk', icon: Headphones },
      { href: '/dashboard/admin?tab=partner-support', label: 'Partner Support Desk', icon: ShieldCheck },
      { href: '/dashboard/admin?tab=settings', label: 'Settings & Audit Logs', icon: Settings },
    ];
  }
  if (
    role === 'ADMIN' ||
    role === 'OPERATIONS_MANAGER' ||
    role === 'SALES_EXECUTIVE'
  ) {
    return [
      { href: '/dashboard/admin?tab=overview', label: 'Command Center', icon: LayoutDashboard },
      { href: '/dashboard/admin?tab=hotels', label: 'Hotels & Properties', icon: Hotel },
      { href: '/dashboard/admin?tab=partners', label: 'Business Partners', icon: Building2 },
      { href: '/dashboard/admin?tab=user-support', label: 'User Support Desk', icon: Headphones },
      { href: '/dashboard/admin?tab=partner-support', label: 'Partner Support Desk', icon: ShieldCheck },
    ];
  }
  if (role === 'WEDDING_VENDOR') {
    return [
      { href: '/dashboard', label: 'Vendor Hub', icon: LayoutDashboard },
      { href: '/dashboard/profile', label: 'Business Profile', icon: User },
      { href: '/contact', label: 'Partner Support', icon: Headphones },
      { href: '/dashboard/security', label: 'Security & Password', icon: Settings },
    ];
  }
  return [
    { href: '/dashboard/enquiries', label: 'My Enquiries', icon: ClipboardList },
    { href: '/dashboard/bookings', label: 'Trips & Bookings', icon: CalendarCheck },
    { href: '/dashboard/rewards', label: 'Mitra Rewards', icon: Award },
    { href: '/dashboard/support', label: 'Guest Support Desk', icon: Headphones },
    { href: '/dashboard/profile', label: 'Personal Details', icon: User },
    { href: '/dashboard/security', label: 'Security & Password', icon: Settings },
  ];
}

function getInitials(name?: string, email?: string) {
  const source = (name || email || 'TM').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  const accountRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isDashboard = pathname?.startsWith('/dashboard');

  const syncSession = () => {
    try {
      const raw = window.localStorage.getItem('tm_user');
      setSessionUser(raw ? JSON.parse(raw) : null);
    } catch {
      setSessionUser(null);
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    syncSession();
    setOpen(false);
    setAccountOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    window.addEventListener('storage', syncSession);
    window.addEventListener('tm-auth-change', syncSession);
    return () => {
      window.removeEventListener('storage', syncSession);
      window.removeEventListener('tm-auth-change', syncSession);
    };
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAccountOpen(false);
        setSearchOpen(false);
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  if (isDashboard) return null;

  const roleMeta = getRoleMeta(sessionUser?.role);
  const dashboardHref = roleMeta.href;
  const initials = getInitials(sessionUser?.fullName, sessionUser?.email);
  const displayName = sessionUser?.fullName?.split(' ')[0] || sessionUser?.email?.split('@')[0] || 'Account';

  const handleSignOut = () => {
    clearStoredSession();
    setSessionUser(null);
    setAccountOpen(false);
    setOpen(false);
    window.location.href = '/login';
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setOpen(false);
    if (q) {
      router.push(`/hotels?search=${encodeURIComponent(q)}`);
    } else {
      router.push('/hotels');
    }
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 transition-all duration-300 bg-[#FBF7F0]',
        scrolled
          ? 'shadow-[0_12px_32px_-12px_rgba(20,32,43,0.24)] border-b border-gold/40'
          : 'border-b border-ivory-deep',
      )}
    >
      {/* Executive utility top bar */}
      <div className="hidden md:block bg-forest-dark text-ivory border-b border-gold/25">
        <div className="container-luxury h-8 flex items-center justify-between text-[11px] tracking-[0.11em]">
          <p className="inline-flex items-center gap-2 uppercase text-gold whitespace-nowrap font-medium">
            <ShieldCheck className="h-3.5 w-3.5 text-gold" />
            Verified Hospitality &amp; Destination Wedding Concierge
          </p>
          <div className="flex items-center gap-4 whitespace-nowrap">
            <span className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[10px] font-bold text-white">
              INR · ₹
            </span>
            <Link href="/faq" className="hover:text-gold transition-colors">
              FAQ
            </Link>
            <span className="h-3 w-px bg-white/15" />
            <Link
              href="/partner-register"
              className="inline-flex items-center gap-1 hover:text-gold transition-colors uppercase"
            >
              List Your Property <ArrowUpRight className="h-3 w-3 text-gold" />
            </Link>
            <span className="h-3 w-px bg-white/15" />
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 hover:text-gold transition-colors"
            >
              <PhoneCall className="h-3 w-3 text-gold" />
              <span>Concierge Desk</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile single-line navigation bar: Toggle | Centered Icon-Only Logo | Search */}
      <div className="container-luxury lg:hidden grid grid-cols-3 h-[68px] items-center">
        <div className="flex items-center justify-start">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="h-10 w-10 rounded-full border border-ivory-deep bg-white text-forest flex items-center justify-center hover:border-gold transition-colors"
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <div className="flex items-center justify-center">
          <Link href="/" aria-label="Hotel Travel Mitra Home" className="inline-flex items-center focus:outline-none">
            <TravelMitraLogo variant="light" compact iconOnly />
          </Link>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className={cn(
              'h-10 w-10 rounded-full border flex items-center justify-center transition-colors',
              searchOpen
                ? 'bg-forest text-white border-forest'
                : 'border-ivory-deep bg-white text-forest hover:border-gold',
            )}
            aria-label="Quick search"
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Desktop single-line navigation bar */}
      <div className="container-luxury hidden lg:flex h-[84px] items-center justify-between gap-4">
        {/* Brand animated vector logo */}
        <Link href="/" className="flex items-center shrink-0 focus:outline-none">
          <TravelMitraLogo variant="light" compact />
        </Link>

        {/* Center primary links with mega-menu dropdowns */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 xl:gap-9"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            if (link.dropdown) {
              return (
                <div key={link.href} className="relative group/menu py-2.5">
                  <Link
                    href={link.href}
                    className={cn(
                      'inline-flex items-center gap-1 whitespace-nowrap text-[15px] font-semibold tracking-[0.01em] transition-colors',
                      active ? 'text-forest' : 'text-charcoal hover:text-gold-dark',
                    )}
                  >
                    {link.label}
                    <ChevronDown className="h-4 w-4 text-muted transition-transform duration-200 group-hover/menu:rotate-180 group-hover/menu:text-gold-dark" />
                  </Link>
                  <span
                    className={cn(
                      'absolute bottom-0 left-0 h-[2.5px] rounded-full bg-gold transition-all duration-300',
                      active ? 'w-full' : 'w-0 group-hover/menu:w-full',
                    )}
                  />
                  {/* Mega-menu panel */}
                  <div className="invisible opacity-0 translate-y-2 group-hover/menu:visible group-hover/menu:opacity-100 group-hover/menu:translate-y-0 transition-all duration-200 absolute -left-8 top-full pt-2.5 z-50">
                    <div className="w-[460px] rounded-xl bg-white border border-ivory-deep shadow-luxury p-3 grid grid-cols-12 gap-3">
                      <div className="col-span-7 space-y-1">
                        {link.dropdown.items.map((sub) => {
                          const Icon = sub.icon;
                          return (
                            <Link
                              key={sub.label}
                              href={sub.href}
                              className="group/item flex items-start gap-3 rounded-lg p-2.5 hover:bg-ivory transition-colors"
                            >
                              <span className="h-8 w-8 rounded-lg bg-forest/5 text-gold-dark group-hover/item:bg-forest group-hover/item:text-white flex items-center justify-center shrink-0 transition-colors">
                                <Icon className="h-4 w-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-[13px] font-bold text-forest leading-tight">
                                  {sub.label}
                                </span>
                                <span className="block text-[11px] text-muted mt-0.5 leading-snug">
                                  {sub.desc}
                                </span>
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                      <div className="col-span-5 rounded-lg bg-forest-dark text-white p-4 flex flex-col justify-between">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300">
                            {link.dropdown.promo.eyebrow}
                          </span>
                          <p className="mt-2 font-serif text-sm font-semibold leading-snug text-white">
                            {link.dropdown.promo.title}
                          </p>
                        </div>
                        <Link
                          href={link.dropdown.promo.href}
                          className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-gold-light hover:text-white transition-colors"
                        >
                          {link.dropdown.promo.cta} <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'group/link relative whitespace-nowrap py-2.5 text-[15px] font-semibold tracking-[0.01em] transition-colors',
                  active ? 'text-forest' : 'text-charcoal hover:text-gold-dark',
                )}
              >
                {link.label}
                <span
                  className={cn(
                    'absolute bottom-0 left-0 h-[2.5px] rounded-full bg-gold transition-all duration-300',
                    active ? 'w-full' : 'w-0 group-hover/link:w-full',
                  )}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right actions — Search + Auth-aware Dashboard & Account Menu */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Quick search hotels"
            className={cn(
              'h-10 w-10 rounded-full flex items-center justify-center border transition-all',
              searchOpen
                ? 'bg-forest text-white border-forest'
                : 'bg-white text-forest border-ivory-deep hover:border-gold hover:text-gold-dark',
            )}
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          <span className="h-6 w-px bg-ivory-deep mx-1" />

          {sessionUser ? (
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
                className={cn(
                  'group inline-flex items-center gap-2.5 rounded-full border bg-white pl-1.5 pr-3.5 py-1.5 shadow-sm transition-all',
                  accountOpen
                    ? 'border-gold ring-2 ring-gold/15'
                    : 'border-forest/15 hover:border-gold hover:shadow-md',
                )}
              >
                <span className="relative h-8 w-8 rounded-full bg-forest text-white text-xs font-bold flex items-center justify-center ring-2 ring-gold/40">
                  {sessionUser.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={sessionUser.avatarUrl}
                      alt={sessionUser.fullName || 'Avatar'}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                </span>
                <span className="text-[13px] font-bold text-forest max-w-[110px] truncate">
                  {displayName}
                </span>
                <ChevronDown
                  className={cn(
                    'h-3.5 w-3.5 text-muted transition-transform duration-200 group-hover:text-gold-dark',
                    accountOpen && 'rotate-180 text-gold-dark',
                  )}
                />
              </button>

              {accountOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2.5 w-72 rounded-2xl bg-white border border-ivory-deep shadow-[0_20px_50px_-12px_rgba(20,32,43,0.22)] p-2.5 z-50"
                >
                  <div className="px-3 py-2.5 rounded-xl bg-ivory border border-ivory-deep/80 mb-2">
                    <div className="flex items-center gap-3">
                      <span className="h-10 w-10 rounded-full bg-forest text-amber-300 text-sm font-bold flex items-center justify-center shrink-0 overflow-hidden">
                        {sessionUser.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={sessionUser.avatarUrl}
                            alt={sessionUser.fullName || 'Avatar'}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          initials
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-forest truncate">
                          {sessionUser.fullName || 'Hotel Travel Mitra Member'}
                        </p>
                        {sessionUser.email && (
                          <p className="text-[11px] text-muted truncate">
                            {sessionUser.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className={cn(
                        'inline-flex items-center gap-1 mt-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                        sessionUser.role === 'SUPER_ADMIN'
                          ? 'bg-[#142C3E] text-amber-300 ring-1 ring-amber-400/50'
                          : sessionUser.role === 'HOTEL_PARTNER'
                            ? 'bg-[#087E83]/15 text-[#087E83]'
                            : 'bg-gold/15 text-gold-dark',
                      )}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      {roleMeta.label}
                    </span>
                  </div>

                  <Link
                    href={dashboardHref}
                    className="mb-2 flex items-center justify-between rounded-xl bg-forest px-3.5 py-2.5 text-xs font-bold tracking-wide text-white shadow-sm hover:bg-forest-light transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <LayoutDashboard className="h-4 w-4 text-amber-300" />
                      {roleMeta.label === 'Mitra Member' ? 'Open My Dashboard' : `Open ${roleMeta.label} Portal`}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
                  </Link>

                  <div className="space-y-0.5">
                    {getAccountMenuLinks(sessionUser.role).map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.label}
                          href={item.href}
                          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-charcoal hover:bg-ivory hover:text-forest transition-colors"
                        >
                          <Icon className="h-4 w-4 text-muted" />
                          {item.label}
                        </Link>
                      );
                    })}
                  </div>

                  <div className="mt-2 pt-2 border-t border-ivory-deep">
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="whitespace-nowrap inline-flex items-center justify-center rounded-lg border border-forest/30 bg-white px-4 py-2.5 text-[13px] font-bold uppercase tracking-[0.08em] text-forest transition-all hover:border-gold hover:text-gold-dark"
              >
                Sign In
              </Link>
              <Link
                href="/contact"
                className="whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-lg bg-gold px-5 py-2.5 text-[13px] font-bold uppercase tracking-[0.08em] text-white shadow-sm transition-all hover:bg-gold-dark hover:shadow-md"
              >
                Enquire Now
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Slide-down Quick Search Bar */}
      {searchOpen && (
        <div className="border-t border-ivory-deep bg-white shadow-md">
          <form onSubmit={handleQuickSearch} className="container-luxury py-3 flex items-center gap-2.5">
            <Search className="h-4 w-4 text-gold-dark shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hotels, resorts, cities (e.g., Puri, Bhubaneswar, Chilika, Konark)..."
              className="flex-1 bg-transparent py-1.5 text-sm text-charcoal placeholder:text-muted focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-forest px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-forest-light transition-colors shrink-0"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="p-1.5 text-muted hover:text-charcoal"
            >
              <X className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      {/* Mobile drawer — auth-aware with expandable dropdown accordions */}
      {open && (
        <div className="lg:hidden border-t border-ivory-deep bg-white shadow-luxury px-5 py-5 space-y-1 max-h-[calc(100vh-68px)] overflow-y-auto">
          {sessionUser && (
            <div className="mb-3 rounded-xl bg-ivory border border-ivory-deep p-3.5 flex items-center gap-3">
              <span className="h-10 w-10 rounded-full bg-forest text-amber-300 font-bold text-sm flex items-center justify-center shrink-0 ring-2 ring-gold/30 overflow-hidden">
                {sessionUser.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={sessionUser.avatarUrl}
                    alt={sessionUser.fullName || 'Avatar'}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-forest truncate">
                  {sessionUser.fullName || 'Hotel Travel Mitra Member'}
                </p>
                <p className="text-[11px] font-semibold text-gold-dark">{roleMeta.label}</p>
              </div>
              <Link
                href={dashboardHref}
                onClick={() => setOpen(false)}
                className="rounded-lg bg-forest px-3.5 py-2 text-xs font-bold text-white shrink-0"
              >
                Dashboard
              </Link>
            </div>
          )}

          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            const expanded = mobileExpanded === link.href;

            if (link.dropdown) {
              return (
                <div key={link.href} className="border-b border-ivory-deep/70">
                  <button
                    type="button"
                    onClick={() => setMobileExpanded(expanded ? null : link.href)}
                    aria-expanded={expanded}
                    className={cn(
                      'w-full flex items-center justify-between py-3.5 text-[15px] font-semibold transition-colors',
                      active || expanded ? 'text-forest' : 'text-charcoal',
                    )}
                  >
                    <span>{link.label}</span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 text-muted transition-transform duration-200',
                        expanded && 'rotate-180 text-gold-dark',
                      )}
                    />
                  </button>
                  {expanded && (
                    <div className="pb-3.5 space-y-1.5 pl-1">
                      {link.dropdown.items.map((sub) => {
                        const Icon = sub.icon;
                        return (
                          <Link
                            key={sub.label}
                            href={sub.href}
                            onClick={() => setOpen(false)}
                            className="flex items-start gap-3 rounded-xl bg-ivory/70 border border-ivory-deep/60 p-3 hover:border-gold transition-colors"
                          >
                            <span className="h-8 w-8 rounded-lg bg-forest/10 text-gold-dark flex items-center justify-center shrink-0">
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="min-w-0">
                              <span className="block text-[13px] font-bold text-forest leading-tight">
                                {sub.label}
                              </span>
                              <span className="block text-[11px] text-muted mt-0.5 leading-snug">
                                {sub.desc}
                              </span>
                            </span>
                          </Link>
                        );
                      })}
                      <Link
                        href={link.dropdown.promo.href}
                        onClick={() => setOpen(false)}
                        className="mt-1 flex items-center justify-between rounded-xl bg-forest-dark text-white px-3.5 py-2.5 text-xs font-bold"
                      >
                        <span>{link.dropdown.promo.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-amber-300" />
                      </Link>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'block py-3.5 text-[15px] font-semibold border-b border-ivory-deep/70 transition-colors',
                  active ? 'text-gold-dark' : 'text-charcoal hover:text-forest',
                )}
              >
                {link.label}
              </Link>
            );
          })}

          {sessionUser ? (
            <div className="pt-4 pb-24 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
                {sessionUser.role === 'HOTEL_PARTNER'
                  ? 'Partner Portal'
                  : sessionUser.role === 'ADMIN' || sessionUser.role === 'SUPER_ADMIN'
                    ? 'Admin Portal'
                    : 'My Account'}
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {getAccountMenuLinks(sessionUser.role).slice(0, 4).map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-ivory-deep bg-ivory px-3 py-2.5 font-semibold text-charcoal"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-red-700"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-5 flex flex-col gap-2.5">
              <Link
                href="/partner-register"
                onClick={() => setOpen(false)}
                className="btn-outline w-full text-xs uppercase tracking-widest"
              >
                List Your Property
              </Link>
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="btn-outline w-full text-xs uppercase tracking-widest"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="btn-gold w-full text-xs uppercase tracking-widest"
                >
                  Register Free
                </Link>
              </div>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="btn-primary w-full text-xs uppercase tracking-widest"
              >
                Enquire Now
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
