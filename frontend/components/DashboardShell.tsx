'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Award,
  CalendarCheck,
  CreditCard,
  ExternalLink,
  Headphones,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { authService } from '@/services/auth.service';
import { clearStoredSession } from '@/services/api-client';
import { cn } from '@/lib/utils';
import { TravelMitraLogo } from '@/components/TravelMitraLogo';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Account Hub', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/rewards', label: 'Rewards & Wallet', icon: Award },
  { href: '/dashboard/transactions', label: 'Booking Transactions', icon: CreditCard },
  { href: '/dashboard/enquiries', label: 'My Enquiries', icon: Inbox },
  { href: '/dashboard/bookings', label: 'Trips & Bookings', icon: CalendarCheck },
  { href: '/dashboard/profile', label: 'Personal Details', icon: User },
  { href: '/dashboard/security', label: 'Security & Password', icon: ShieldCheck },
  { href: '/dashboard/support', label: 'Guest Support Desk', icon: Headphones },
];

export function DashboardShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: meRes, isError } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => authService.getMe(),
  });

  const user = meRes?.user;
  const firstName = (user?.fullName || 'Guest').split(' ')[0];

  const handleLogout = () => {
    clearStoredSession();
    router.push('/login');
  };

  if (isError) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center p-6">
        <div className="bg-white border border-ivory-deep rounded-2xl p-10 text-center max-w-md w-full shadow-luxury">
          <User className="h-12 w-12 text-gold-dark mx-auto mb-3" />
          <h1 className="font-serif text-3xl font-bold text-forest">Sign In Required</h1>
          <p className="mt-2 text-sm text-muted">
            Please sign in to access your Hotel Travel Mitra account portal.
          </p>
          <Link href="/login" className="btn-gold mt-6 w-full">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  const Sidebar = (
    <div className="flex flex-col h-full bg-forest-dark text-white">
      <div className="px-5 py-6 border-b border-white/10">
        <Link href="/" className="inline-flex">
          <TravelMitraLogo variant="dark" compact />
        </Link>
        <div className="mt-5 flex items-center gap-3 rounded-xl bg-white/10 p-3">
          <div className="h-10 w-10 rounded-full bg-gold text-white font-serif text-lg font-bold flex items-center justify-center shrink-0 overflow-hidden ring-2 ring-gold/40">
            {(user as { avatarUrl?: string | null } | undefined)?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={(user as { avatarUrl?: string | null }).avatarUrl!}
                alt={user?.fullName || 'Profile'}
                className="h-full w-full object-cover"
              />
            ) : (
              firstName.charAt(0).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{user?.fullName || 'Guest'}</p>
            <p className="text-[11px] font-semibold text-amber-300">Mitra Rewards · Level 1</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all',
                active
                  ? 'bg-gold text-white shadow-sm'
                  : 'text-ivory/90 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          href="/"
          className="w-full flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-semibold text-ivory/90 hover:bg-white/10 transition-colors"
        >
          <ExternalLink className="h-4 w-4 text-amber-300" />
          Back to Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-semibold text-ivory/90 hover:bg-red-500/80 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F2EC] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">{Sidebar}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 p-1.5 rounded-md bg-white/10 text-white"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
            {Sidebar}
          </aside>
        </div>
      )}

      {/* Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-ivory-deep px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-md border border-ivory-deep text-forest"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-serif text-lg sm:text-xl font-bold text-forest truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-[11px] text-muted truncate">{subtitle}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <Link href="/hotels" className="hidden sm:inline-flex btn-outline py-1.5 px-3.5 text-xs">
              Explore Hotels
            </Link>
            <Link href="/contact" className="btn-gold py-1.5 px-4 text-xs">
              New Enquiry
            </Link>
          </div>
        </header>

        <div className="p-5 sm:p-8 flex-1 max-w-6xl w-full space-y-6">{children}</div>
      </div>
    </div>
  );
}
