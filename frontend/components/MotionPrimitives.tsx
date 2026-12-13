'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function Reveal({
  children,
  delay = 0,
  y = 20,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function HeritageDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-12 bg-gradient-to-r from-transparent to-gold/70" />
      <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
      <span className="h-px w-12 bg-gradient-to-l from-transparent to-gold/70" />
    </div>
  );
}

export function FloatingOrnament() {
  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none select-none w-full h-full opacity-[0.07]"
    >
      <circle cx="200" cy="200" r="180" stroke="#C86B3C" strokeWidth="1" />
      <circle cx="200" cy="200" r="140" stroke="#C86B3C" strokeWidth="1" strokeDasharray="4 8" />
      <path d="M200 20 L235 165 L380 200 L235 235 L200 380 L165 235 L20 200 L165 165 Z" stroke="#C86B3C" strokeWidth="1" />
      <circle cx="200" cy="200" r="42" stroke="#C86B3C" strokeWidth="1" />
    </svg>
  );
}
