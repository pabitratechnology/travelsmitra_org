'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';

const LABEL_MAP: Record<string, string> = {
  hotels: 'Hotels & Resorts',
  weddings: 'Destination Weddings',
  banquets: 'Banquets & Events',
  vendors: 'Planners & Vendors',
  about: 'About Us',
  contact: 'Contact Concierge',
  faq: 'FAQ',
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  'cancellation-policy': 'Cancellation Policy',
  'partner-register': 'Partner Registration',
  login: 'Sign In',
  signup: 'Create Account',
  'forgot-password': 'Reset Password',
  dashboard: 'Dashboard',
  admin: 'Admin Console',
  partner: 'Partner Portal',
};

function formatSegment(seg: string): string {
  if (LABEL_MAP[seg]) return LABEL_MAP[seg];
  return seg
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function Breadcrumbs() {
  const pathname = usePathname();
  if (!pathname || pathname === '/' || pathname.startsWith('/dashboard')) return null;

  const segments = pathname.split('/').filter(Boolean);
  const crumbs = segments.map((seg, idx) => ({
    label: formatSegment(seg),
    href: '/' + segments.slice(0, idx + 1).join('/'),
    isLast: idx === segments.length - 1,
  }));

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hoteltravelmitra.com';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl,
      },
      ...crumbs.map((c, idx) => ({
        '@type': 'ListItem',
        position: idx + 2,
        name: c.label,
        item: `${siteUrl}${c.href}`,
      })),
    ],
  };

  return (
    <div className="bg-ivory-warm border-b border-ivory-deep">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav
        aria-label="Breadcrumb"
        className="container-luxury py-2.5 flex items-center flex-wrap gap-1.5 text-xs sm:text-[13px]"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-medium text-forest hover:text-gold-dark transition-colors"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Home</span>
        </Link>

        {crumbs.map((crumb) => (
          <span key={crumb.href} className="inline-flex items-center gap-1.5">
            <ChevronRight className="h-3.5 w-3.5 text-muted shrink-0" />
            {crumb.isLast ? (
              <span className="font-semibold text-gold-dark">{crumb.label}</span>
            ) : (
              <Link
                href={crumb.href}
                className="font-medium text-forest hover:text-gold-dark transition-colors"
              >
                {crumb.label}
              </Link>
            )}
          </span>
        ))}
      </nav>
    </div>
  );
}
