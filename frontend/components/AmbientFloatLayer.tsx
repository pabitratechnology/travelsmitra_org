'use client';

import { usePathname } from 'next/navigation';

const BALLOONS = [
  { left: '5%', size: 28, delay: '-2s', duration: '18s', bg: 'radial-gradient(circle at 32% 28%, #FFF7DC 0%, #F5C76B 48%, #C07A2E 100%)', sway: 'float-sway-a' },
  { left: '14%', size: 20, delay: '-9s', duration: '21s', bg: 'radial-gradient(circle at 32% 28%, #DFF8F4 0%, #3CB8AE 52%, #087E83 100%)', sway: 'float-sway-b' },
  { left: '24%', size: 32, delay: '-14s', duration: '23s', bg: 'radial-gradient(circle at 32% 28%, #FFE5D6 0%, #F28C5C 52%, #C05E2F 100%)', sway: 'float-sway-a' },
  { left: '37%', size: 22, delay: '-5s', duration: '19s', bg: 'radial-gradient(circle at 32% 28%, #FFFDF5 0%, #F6D38A 55%, #C6A15B 100%)', sway: 'float-sway-b' },
  { left: '50%', size: 26, delay: '-11s', duration: '22s', bg: 'radial-gradient(circle at 32% 28%, #E1F7F5 0%, #4AC2B8 50%, #0A6E74 100%)', sway: 'float-sway-a' },
  { left: '63%', size: 30, delay: '-3s', duration: '20s', bg: 'radial-gradient(circle at 32% 28%, #FFEBD4 0%, #F2A65A 52%, #B85427 100%)', sway: 'float-sway-b' },
  { left: '75%', size: 21, delay: '-12s', duration: '21s', bg: 'radial-gradient(circle at 32% 28%, #FFF2CC 0%, #EAB308 55%, #B45309 100%)', sway: 'float-sway-a' },
  { left: '84%', size: 34, delay: '-7s', duration: '24s', bg: 'radial-gradient(circle at 32% 28%, #FFDED2 0%, #EC7D52 50%, #9E3F1E 100%)', sway: 'float-sway-b' },
  { left: '92%', size: 24, delay: '-16s', duration: '18s', bg: 'radial-gradient(circle at 32% 28%, #D8F5F0 0%, #2AA89E 52%, #087E83 100%)', sway: 'float-sway-a' },
  { left: '43%', size: 18, delay: '-1s', duration: '17s', bg: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #F6D38A 58%, #C6A15B 100%)', sway: 'float-sway-b' },
];

export function AmbientFloatLayer() {
  const pathname = usePathname();
  if (pathname?.startsWith('/dashboard')) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35] overflow-hidden select-none motion-reduce:hidden"
    >
      {/* Soft ambient color aurora washes */}
      <div
        className="ambient-aurora-gold absolute -top-24 -left-24 h-80 w-80 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(246,211,138,0.28), transparent 70%)' }}
      />
      <div
        className="ambient-aurora-teal absolute bottom-10 -right-24 h-96 w-96 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(8,126,131,0.24), transparent 70%)' }}
      />

      {/* Immediately visible live floating balloons */}
      {BALLOONS.map((b, i) => (
        <span
          key={i}
          className={`tm-balloon ${b.sway}`}
          style={{
            left: b.left,
            width: `${b.size}px`,
            height: `${Math.round(b.size * 1.22)}px`,
            animationDelay: b.delay,
            animationDuration: b.duration,
          }}
        >
          <span
            className="block h-full w-full relative shadow-[0_8px_20px_rgba(20,44,62,0.22)]"
            style={{
              background: b.bg,
              borderRadius: '50% 50% 46% 46% / 56% 56% 44% 44%',
              border: '1px solid rgba(255,255,255,0.55)',
              opacity: 0.78,
            }}
          >
            {/* Glossy specular shine */}
            <span
              className="absolute rounded-full bg-white/80"
              style={{ top: '16%', left: '20%', width: '24%', height: '24%', filter: 'blur(0.5px)' }}
            />
          </span>
          {/* Balloon knot */}
          <span
            className="block mx-auto -mt-0.5"
            style={{
              width: '5px',
              height: '4px',
              background: 'rgba(198,161,91,0.85)',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            }}
          />
          {/* Floating string */}
          <span
            className="block mx-auto w-px"
            style={{
              height: '18px',
              background: 'linear-gradient(to bottom, rgba(198,161,91,0.75), rgba(198,161,91,0))',
            }}
          />
        </span>
      ))}
    </div>
  );
}
