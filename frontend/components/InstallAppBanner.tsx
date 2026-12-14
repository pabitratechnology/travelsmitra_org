'use client';

import { useEffect, useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true);
      return;
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed || dismissed || !deferredPrompt) return null;

  const handleInstall = async () => {
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstalled(true);
      }
      setDeferredPrompt(null);
    } catch {
      setDismissed(true);
    }
  };

  return (
    <div className="fixed bottom-20 lg:bottom-5 right-4 z-50 max-w-sm rounded-2xl bg-navy text-white border border-gold/40 shadow-2xl p-3.5 flex items-center gap-3">
      <div className="h-10 w-10 rounded-xl bg-gold/20 border border-gold/40 flex items-center justify-center shrink-0">
        <Smartphone className="h-5 w-5 text-gold" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-white truncate">Install Hotel Travel Mitra App</p>
        <p className="text-[11px] text-ivory/75">Quick booking, live quotes &amp; Genius offers</p>
      </div>
      <button
        type="button"
        onClick={handleInstall}
        className="inline-flex items-center gap-1 rounded-lg bg-gold px-3 py-1.5 text-xs font-bold text-navy hover:bg-gold-light transition-colors shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        Install
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss install prompt"
        className="p-1 text-ivory/60 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
