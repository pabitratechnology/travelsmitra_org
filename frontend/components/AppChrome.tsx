'use client';

import { usePathname } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import { Navbar } from '@/components/Navbar';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Footer } from '@/components/Footer';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { NavigationProgress } from '@/components/NavigationProgress';
import { AmbientFloatLayer } from '@/components/AmbientFloatLayer';
import { InstallAppBanner } from '@/components/InstallAppBanner';

export function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard');

  if (isDashboard) {
    return (
      <>
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        <main className="min-h-screen pb-16 lg:pb-0">{children}</main>
        <MobileBottomNav />
      </>
    );
  }

  return (
    <>
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <AmbientFloatLayer />
      <Navbar />
      <Breadcrumbs />
      <InstallAppBanner />
      <main className="flex-1 pb-20 lg:pb-0">{children}</main>
      <Footer />
      <MobileBottomNav />
    </>
  );
}
