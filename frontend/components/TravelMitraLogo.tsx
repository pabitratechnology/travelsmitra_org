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
  const teal = isDark ? '#5EEAD4' : '#087E83';
  const subText = isDark ? 'rgba(255,255,255,0.9)' : '#2C3A47';

  const markW = compact ? 68 : 90;
  const markH = compact ? 52 : 68;

  return (
    <motion.div
      initial="rest"
      whileHover="hover"
      animate="visible"
      className="inline-flex items-center gap-3 select-none whitespace-nowrap"
    >
      {/* Animated HTM Monogram + Luxury Hotel Arch + Location Pin + Airplane Arc + Coastal Wave */}
      <svg
        width={markW}
        height={markH}
        viewBox="0 0 136 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 overflow-visible"
      >
        {/* Coastal waves */}
        <motion.path
          d="M6 88 C 30 78, 56 96, 92 84 C 104 80, 114 82, 126 86"
          stroke={accent}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="170"
          initial={{ strokeDashoffset: 170, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M12 81 C 34 72, 58 88, 84 78"
          stroke={primary}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="110"
          initial={{ strokeDashoffset: 110, opacity: 0 }}
          animate={{ strokeDashoffset: 0, opacity: 1 }}
          transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Luxury Hotel H + T Monogram */}
        <path d="M8 22 H17 V44 H30 V22 H39 V74 H30 V52 H17 V74 H8 Z" fill={primary} />
        <path d="M43 22 H72 V30 H62 V74 H53 V30 H43 Z" fill={primary} />

        {/* M Monogram */}
        <path
          d="M74 74 V32 L98 56 L122 32 V74 H113 V47 L98 62 L83 47 V74 Z"
          fill={primary}
        />

        {/* Animated Hotel Location Pin inside M */}
        <motion.g
          variants={{
            rest: { y: 0 },
            visible: { y: [0, -2, 0], transition: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' } },
            hover: { y: -4, scale: 1.06, transition: { duration: 0.25 } },
          }}
          style={{ transformOrigin: '98px 63px' }}
        >
          <path
            d="M98 46 C90.8 46 85 51.5 85 58.5 C85 67.5 98 79 98 79 C98 79 111 67.5 111 58.5 C111 51.5 105.2 46 98 46 Z"
            fill={accent}
          />
          <rect x="90.5" y="58" width="15" height="4.5" rx="1" fill="#FFFFFF" />
          <rect x="91" y="55" width="4" height="3" rx="0.8" fill="#FFFFFF" />
          <rect x="96" y="56" width="8.5" height="2" rx="0.8" fill="#FFFFFF" />
          <rect x="90.5" y="62.5" width="1.6" height="2.2" fill="#FFFFFF" />
          <rect x="103.9" y="62.5" width="1.6" height="2.2" fill="#FFFFFF" />
        </motion.g>

        {/* Sweeping Airplane Flight Arc */}
        <motion.path
          d="M14 48 C 12 24, 58 18, 106 9"
          stroke={accent}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="150"
          initial={{ strokeDashoffset: 150 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Animated Airplane */}
        <motion.g
          variants={{
            rest: { x: 0, y: 0 },
            visible: {
              x: [0, 3, 0],
              y: [0, -2, 0],
              transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
            },
            hover: { x: 6, y: -4, transition: { duration: 0.3 } },
          }}
          style={{ transformOrigin: '112px 8px' }}
        >
          <path d="M104 10 L125 1 L119 17 L114 12 L109 16 L109 11 Z" fill={primary} />
        </motion.g>
      </svg>

      {!iconOnly && (
        <>
          <span
            className="w-px self-stretch my-1.5 opacity-35"
            style={{ backgroundColor: primary }}
          />

          <div className="flex flex-col leading-[0.95]">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span
                className="text-[9.5px] font-extrabold uppercase tracking-[0.28em]"
                style={{ color: teal }}
              >
                HOTEL
              </span>
              <span className="h-px w-4 opacity-50" style={{ backgroundColor: accent }} />
            </div>
            <div className="flex items-baseline gap-1">
              <span
                className={`font-serif font-bold tracking-tight ${compact ? 'text-[23px]' : 'text-[28px]'}`}
                style={{ color: primary }}
              >
                Travel
              </span>
              <span
                className={`font-serif font-bold tracking-tight ${compact ? 'text-[23px]' : 'text-[28px]'}`}
                style={{ color: accent }}
              >
                Mitra
              </span>
              <svg
                width={compact ? 18 : 22}
                height={compact ? 14 : 17}
                viewBox="0 0 28 20"
                fill="none"
                className="shrink-0 -ml-0.5"
                aria-hidden="true"
              >
                <path d="M2 16 C 9 8, 18 7, 25 14" stroke={accent} strokeWidth="2.3" strokeLinecap="round" />
                <path d="M19 9 C 19 4, 15 2, 12 3" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
                <path d="M19 9 C 22 4, 25 3, 27 5" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
                <path d="M19 9 L19 14" stroke={accent} strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </div>

            {showTagline ? (
              <div className="mt-1.5 flex items-center gap-2">
                <span className="h-px w-4 opacity-60" style={{ backgroundColor: accent }} />
                <span
                  className="text-[9px] font-semibold uppercase tracking-[0.24em]"
                  style={{ color: subText }}
                >
                  Stay · Celebrate · Explore
                </span>
                <span className="h-px w-4 opacity-60" style={{ backgroundColor: accent }} />
              </div>
            ) : (
              <span
                className="mt-1 text-[8px] font-semibold uppercase tracking-[0.26em]"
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
