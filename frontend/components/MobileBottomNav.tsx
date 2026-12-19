'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Building2,
  CalendarCheck,
  CalendarHeart,
  Globe,
  Home,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type RoleGroup = 'GUEST' | 'CUSTOMER' | 'PARTNER' | 'ADMIN';

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  match: (p: string, search: string) => boolean;
};

export function MobileBottomNav() {
  const pathname = usePathname() || '/';
  const [roleGroup, setRoleGroup] = useState<RoleGroup>('GUEST');
  const [queryStr, setQueryStr] = useState('');

  const syncSession = () => {
    setQueryStr(typeof window !== 'undefined' ? window.location.search : '');
    try {
      const token = window.localStorage.getItem('tm_access_token');
      const raw = window.localStorage.getItem('tm_user');
      if (!raw || !token) {
        setRoleGroup('GUEST');
        return;
      }
      const user = JSON.parse(raw) as { role?: string };
      const r = (user?.role || '').toUpperCase();
      if (r === 'SUPER_ADMIN' || r === 'ADMIN' || r === 'OPERATIONS_MANAGER' || r === 'SALES_EXECUTIVE') {
        setRoleGroup('ADMIN');
      } else if (r === 'HOTEL_PARTNER') {
        setRoleGroup('PARTNER');
      } else {
        setRoleGroup('CUSTOMER');
      }
    } catch {
      setRoleGroup('GUEST');
    }
  };

  useEffect(() => {
    syncSession();
    const onTabEvent = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) {
        setQueryStr(detail === 'overview' ? '' : `?tab=${detail}`);
      }
    };
    window.addEventListener('tm-auth-change', syncSession);
    window.addEventListener('storage', syncSession);
    window.addEventListener('popstate', syncSession);
    window.addEventListener('tm-dashboard-tab', onTabEvent);
    return () => {
      window.removeEventListener('tm-auth-change', syncSession);
      window.removeEventListener('storage', syncSession);
      window.removeEventListener('popstate', syncSession);
      window.removeEventListener('tm-dashboard-tab', onTabEvent);
    };
  }, [pathname]);

  const isInAdminPanel = pathname.startsWith('/dashboard/admin');
  const isInPartnerPanel = pathname.startsWith('/dashboard/partner');

  let ITEMS: NavItem[];

  if (isInAdminPanel && roleGroup === 'ADMIN') {
    ITEMS = [
      {
        href: '/dashboard/admin',
        label: 'Overview',
        icon: LayoutDashboard,
        match: (p, s) => p === '/dashboard/admin' && !s.includes('tab='),
      },
      {
        href: '/dashboard/admin?tab=hotels',
        label: 'Hotels',
        icon: Building2,
        match: (p, s) => p === '/dashboard/admin' && s.includes('tab=hotels'),
      },
      {
        href: '/dashboard/admin?tab=bookings',
        label: 'Bookings',
        icon: Inbox,
        match: (p, s) => p === '/dashboard/admin' && s.includes('tab=bookings'),
      },
      {
        href: '/dashboard/admin?tab=users',
        label: 'Users',
        icon: Users,
        match: (p, s) => p === '/dashboard/admin' && s.includes('tab=users'),
      },
      {
        href: '/',
        label: 'Website',
        icon: Globe,
        match: (p) => p === '/',
      },
    ];
  } else if (isInPartnerPanel && roleGroup === 'PARTNER') {
    ITEMS = [
      {
        href: '/dashboard/partner',
        label: 'Overview',
        icon: LayoutDashboard,
        match: (p, s) => p === '/dashboard/partner' && !s.includes('tab='),
      },
      {
        href: '/dashboard/partner?tab=properties',
        label: 'Properties',
        icon: Building2,
        match: (p, s) => p === '/dashboard/partner' && s.includes('tab=properties'),
      },
      {
        href: '/dashboard/partner?tab=events',
        label: 'Events',
        icon: CalendarHeart,
        match: (p, s) => p === '/dashboard/partner' && s.includes('tab=events'),
      },
      {
        href: '/dashboard/partner?tab=enquiries',
        label: 'Enquiries',
        icon: Inbox,
        match: (p, s) => p === '/dashboard/partner' && s.includes('tab=enquiries'),
      },
      {
        href: '/dashboard/partner?tab=profile',
        label: 'Profile',
        icon: User,
        match: (p, s) => p === '/dashboard/partner' && s.includes('tab=profile'),
      },
    ];
  } else if (roleGroup === 'ADMIN') {
    ITEMS = [
      { href: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
      { href: '/hotels', label: 'Hotels', icon: Building2, match: (p) => p.startsWith('/hotels') },
      { href: '/weddings', label: 'Weddings', icon: Sparkles, match: (p) => p.startsWith('/weddings') },
      { href: '/contact', label: 'Enquire', icon: MessageSquare, match: (p) => p.startsWith('/contact') },
      {
        href: '/dashboard/admin',
        label: 'Admin',
        icon: ShieldCheck,
        match: (p) => p.startsWith('/dashboard'),
      },
    ];
  } else if (roleGroup === 'PARTNER') {
    ITEMS = [
      { href: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
      { href: '/hotels', label: 'Hotels', icon: Building2, match: (p) => p.startsWith('/hotels') },
      { href: '/weddings', label: 'Weddings', icon: Sparkles, match: (p) => p.startsWith('/weddings') },
      { href: '/dashboard/support', label: 'Support', icon: MessageSquare, match: (p) => p.startsWith('/dashboard/support') },
      {
        href: '/dashboard/partner',
        label: 'Partner',
        icon: LayoutDashboard,
        match: (p) => p.startsWith('/dashboard/partner'),
      },
    ];
  } else if (roleGroup === 'CUSTOMER') {
    ITEMS = [
      { href: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
      { href: '/hotels', label: 'Hotels', icon: Building2, match: (p) => p.startsWith('/hotels') },
      { href: '/weddings', label: 'Weddings', icon: Sparkles, match: (p) => p.startsWith('/weddings') },
      { href: '/dashboard/bookings', label: 'Bookings', icon: CalendarCheck, match: (p) => p.startsWith('/dashboard/bookings') },
      {
        href: '/dashboard',
        label: 'Profile',
        icon: User,
        match: (p) => p.startsWith('/dashboard') && !p.startsWith('/dashboard/bookings'),
      },
    ];
  } else {
    ITEMS = [
      { href: '/', label: 'Home', icon: Home, match: (p) => p === '/' },
      { href: '/hotels', label: 'Hotels', icon: Building2, match: (p) => p.startsWith('/hotels') },
      { href: '/weddings', label: 'Weddings', icon: Sparkles, match: (p) => p.startsWith('/weddings') },
      { href: '/contact', label: 'Enquire', icon: MessageSquare, match: (p) => p.startsWith('/contact') },
      {
        href: '/login',
        label: 'Sign In',
        icon: User,
        match: (p) => p.startsWith('/login') || p.startsWith('/signup'),
      },
    ];
  }

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-ivory-deep shadow-[0_-6px_24px_rgba(20,32,43,0.12)] pb-[max(env(safe-area-inset-bottom),6px)]"
    >
      <div className="grid grid-cols-5 min-h-[60px] py-1">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname, queryStr);
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => {
                if (typeof window === 'undefined') return;
                const qIdx = item.href.indexOf('?');
                const nextSearch = qIdx >= 0 ? item.href.slice(qIdx) : '';
                setQueryStr(nextSearch);
                if (item.href.startsWith('/dashboard/admin') || item.href.startsWith('/dashboard/partner')) {
                  const t = new URLSearchParams(nextSearch).get('tab') || 'overview';
                  window.dispatchEvent(new CustomEvent('tm-dashboard-tab', { detail: t }));
                }
              }}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 text-[10px] font-bold tracking-wide transition-colors',
                active ? 'text-gold-dark' : 'text-muted hover:text-forest',
              )}
            >
              {active && (
                <span className="absolute top-0 left-3 right-3 h-[3px] rounded-b-full bg-gold" />
              )}
              <Icon className={cn('h-5 w-5', active ? 'text-gold-dark' : 'text-muted')} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
