'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Building2, Home, MessageSquare, Sparkles, User } from 'lucide-react';
import { cn } from '@/lib/utils';

export function MobileBottomNav() {
  const pathname = usePathname();
  const [accountHref, setAccountHref] = useState('/login');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem('tm_user');
      if (!raw) {
        setAccountHref('/login');
        return;
      }
      const user = JSON.parse(raw) as { role?: string };
      if (
        user?.role === 'SUPER_ADMIN' ||
        user?.role === 'ADMIN' ||
        user?.role === 'OPERATIONS_MANAGER' ||
        user?.role === 'SALES_EXECUTIVE'
      ) {
        setAccountHref('/dashboard/admin');
      } else if (user?.role === 'HOTEL_PARTNER') {
        setAccountHref('/dashboard/partner');
      } else {
        setAccountHref('/dashboard');
      }
    } catch {
      setAccountHref('/login');
    }
  }, [pathname]);

  if (pathname?.startsWith('/dashboard/partner')) return null;

  const ITEMS = [
    { href: '/', label: 'Home', icon: Home, match: (p: string) => p === '/' },
    { href: '/hotels', label: 'Hotels', icon: Building2, match: (p: string) => p.startsWith('/hotels') },
    { href: '/weddings', label: 'Weddings', icon: Sparkles, match: (p: string) => p.startsWith('/weddings') },
    { href: '/contact', label: 'Enquire', icon: MessageSquare, match: (p: string) => p.startsWith('/contact') },
    {
      href: accountHref,
      label: 'Account',
      icon: User,
      match: (p: string) => p.startsWith('/dashboard') || p.startsWith('/login') || p.startsWith('/signup'),
    },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-ivory-deep shadow-[0_-6px_24px_rgba(20,32,43,0.12)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 h-16">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname || '/');
          return (
            <Link
              key={item.label}
              href={item.href}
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
