'use client';

import { motion } from 'framer-motion';

interface TravelMitraLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  compact?: boolean;
  iconOnly?: boolean;
}

export function TravelMitraLogo({
  variant = 'light',
  showTagline = false,
  compact = false,
  iconOnly = false,
}: TravelMitraLogoProps) {
  const isDark = variant === 'dark';
  const primary = isDark ? '#FFFFFF' : '#14202B';
  const accent = isDark ? '#E89262' : '#B85427';
  const subText = isDark ? 'rgba(255,255,255,0.9)' : '#2C3A47';

  const markW = compact ? 66 : 88;
  const markH = compact ? 52 : 68;

  return (
    <motion.div
      initial="rest"
      whileHover="hover"
      animate="visible"
      className="inline-flex items-center gap-3.5 select-none whitespace-nowrap"
    >
      {/* Animated TM Monogram + Airplane Arc + Hotel Pin + Coastal Wave */}
      <svg
        width={markW}
        height={markH}
        viewBox="0 0 130 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 overflow-visible"
      >
        {/* Subtle bottom wave accents */}
        <motion.path
          d="M6 88 C 28 78, 52 96, 86 84 C 98 80, 108 82, 118 86"
          stroke={accent}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="160"
          initial={{ strokeDashoffset: 160, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M12 81 C 32 72, 54 88, 78 78"
          stroke={primary}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="100"
          initial={{ strokeDashoffset: 100, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* T Monogram */}
        <path
          d="M10 20 H56 V29 H38 V72 H28 V29 H10 Z"
          fill={primary}
        />

        {/* M Monogram */}
        <path
          d="M52 74 V32 L78 58 L104 32 V74 H94 V47 L78 63 L62 47 V74 Z"
          fill={primary}
        />

        {/* Stylized Hotel Buildings Silhouette on left wave */}
        <g fill={primary}>
          <rect x="14" y="54" width="12" height="22" rx="1" />
          <rect x="28" y="48" width="14" height="28" rx="1" />
          <rect x="17" y="58" width="2.5" height="3" fill={isDark ? '#14202B' : '#FBF7F0'} />
          <rect x="21.5" y="58" width="2.5" height="3" fill={isDark ? '#14202B' : '#FBF7F0'} />
          <rect x="31" y="53" width="3" height="3.5" fill={isDark ? '#14202B' : '#FBF7F0'} />
          <rect x="36" y="53" width="3" height="3.5" fill={isDark ? '#14202B' : '#FBF7F0'} />
          <rect x="31" y="60" width="3" height="3.5" fill={isDark ? '#14202B' : '#FBF7F0'} />
          <rect x="36" y="60" width="3" height="3.5" fill={isDark ? '#14202B' : '#FBF7F0'} />
        </g>

        {/* Animated Hotel Location Pin inside M */}
        <motion.g
          variants={{
            rest: { y: 0 },
            visible: { y: [0, -2, 0], transition: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' } },
            hover: { y: -4, scale: 1.06, transition: { duration: 0.25 } },
          }}
          style={{ transformOrigin: '78px 63px' }}
        >
          <path
            d="M78 46 C70.8 46 65 51.5 65 58.5 C65 67.5 78 79 78 79 C78 79 91 67.5 91 58.5 C91 51.5 85.2 46 78 46 Z"
            fill={accent}
          />
          {/* Minimal Bed Icon */}
          <rect x="70.5" y="58" width="15" height="4.5" rx="1" fill="#FFFFFF" />
          <rect x="71" y="55" width="4" height="3" rx="0.8" fill="#FFFFFF" />
          <rect x="76" y="56" width="8.5" height="2" rx="0.8" fill="#FFFFFF" />
          <rect x="70.5" y="62.5" width="1.6" height="2.2" fill="#FFFFFF" />
          <rect x="83.9" y="62.5" width="1.6" height="2.2" fill="#FFFFFF" />
        </motion.g>

        {/* Sweeping Airplane Flight Arc */}
        <motion.path
          d="M16 50 C 12 30, 52 24, 96 10"
          stroke={accent}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="140"
          initial={{ strokeDashoffset: 140 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Animated Airplane */}
        <motion.g
          variants={{
            rest: { x: 0, y: 0, rotate: 0 },
            visible: {
              x: [0, 3, 0],
              y: [0, -2, 0],
              transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
            },
            hover: {
              x: 6,
              y: -4,
              transition: { duration: 0.3 },
            },
          }}
          style={{ transformOrigin: '104px 8px' }}
        >
          <path
            d="M94 11 L115 2 L109 18 L104 13 L99 17 L99 12 Z"
            fill={primary}
          />
        </motion.g>
      </svg>

      {!iconOnly && (
        <>
          {/* Thin vertical divider */}
          <span
            className="w-px self-stretch my-1.5 opacity-35"
            style={{ backgroundColor: primary }}
          />

          {/* Stacked Serif Wordmark */}
          <div className="flex flex-col leading-[0.94]">
            <div className="flex items-baseline gap-1">
              <span
                className={`font-serif font-bold tracking-tight ${compact ? 'text-[27px]' : 'text-[34px]'}`}
                style={{ color: primary }}
              >
                Travels
              </span>
              {/* Rising palm wave accent */}
              <svg
                width={compact ? 22 : 28}
                height={compact ? 17 : 22}
                viewBox="0 0 28 20"
                fill="none"
                className="shrink-0 -ml-0.5 -mb-0.5"
                aria-hidden="true"
              >
                <path d="M2 16 C 9 8, 18 7, 25 14" stroke={accent} strokeWidth="2.3" strokeLinecap="round" />
                <path d="M19 9 C 19 4, 15 2, 12 3" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
                <path d="M19 9 C 22 4, 25 3, 27 5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
                <path d="M19 9 L19 14" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </div>
            <span
              className={`font-serif font-bold tracking-tight ${compact ? 'text-[27px]' : 'text-[34px]'}`}
              style={{ color: accent }}
            >
              Mitra
            </span>

            {showTagline ? (
              <div className="mt-2 flex items-center gap-2">
                <span className="h-px w-5 opacity-60" style={{ backgroundColor: accent }} />
                <span
                  className="text-[9.5px] font-semibold uppercase tracking-[0.26em]"
                  style={{ color: subText }}
                >
                  Stay · Celebrate · Explore
                </span>
                <span className="h-px w-5 opacity-60" style={{ backgroundColor: accent }} />
              </div>
            ) : (
              <span
                className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.28em]"
                style={{ color: subText }}
              >
                Stay · Celebrate · Explore
              </span>
            )}
          </div>
        </>
      )}
    </motion.div>
  );
}
