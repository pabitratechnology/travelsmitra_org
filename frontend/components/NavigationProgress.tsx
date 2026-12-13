'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

/**
 * Lightweight, zero-dependency top navigation progress bar.
 * Starts the instant any internal link is clicked and completes when the route commits.
 */
export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  // Route finished changing -> complete bar
  useEffect(() => {
    if (!loading) return;
    setProgress(100);
    const doneTimer = setTimeout(() => {
      setLoading(false);
      setProgress(0);
    }, 180);
    return () => clearTimeout(doneTimer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  // Listen for clicks on internal links for immediate visual response
  useEffect(() => {
    let trickleTimer: ReturnType<typeof setInterval> | undefined;
    let safetyTimer: ReturnType<typeof setTimeout> | undefined;

    const start = () => {
      setLoading(true);
      setProgress(22);
      if (trickleTimer) clearInterval(trickleTimer);
      trickleTimer = setInterval(() => {
        setProgress((prev) => (prev < 88 ? prev + (90 - prev) * 0.14 : prev));
      }, 160);
      if (safetyTimer) clearTimeout(safetyTimer);
      safetyTimer = setTimeout(() => {
        setLoading(false);
        setProgress(0);
        if (trickleTimer) clearInterval(trickleTimer);
      }, 8000);
    };

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = (e.target as HTMLElement | null)?.closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return;
      }
      if (target.target && target.target !== '_self') return;

      try {
        const url = new URL(href, window.location.href);
        if (url.origin !== window.location.origin) return;
        const nextFull = `${url.pathname}${url.search}`;
        const currFull = `${window.location.pathname}${window.location.search}`;
        if (nextFull === currFull) return;
        start();
      } catch {
        // ignore invalid URLs
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      if (trickleTimer) clearInterval(trickleTimer);
      if (safetyTimer) clearTimeout(safetyTimer);
    };
  }, []);

  if (!loading && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[200] h-[3px] pointer-events-none bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-gold via-amber-300 to-gold-dark shadow-[0_0_10px_rgba(246,211,138,0.85)] transition-[width,opacity] duration-150 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress === 100 ? 0 : 1,
        }}
      />
    </div>
  );
}
