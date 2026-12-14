'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, Globe2, MapPin } from 'lucide-react';
import indiaMapData from '@/lib/india-states-svg.json';
import odishaMapData from '@/lib/odisha-districts-svg.json';
import { cn } from '@/lib/utils';

type MapRegion = { name: string; d: string; cx: number; cy: number };
type MapMode = 'india' | 'odisha';

type RegionInfo = {
  tag: string;
  season: string;
  description: string;
  imgA: string;
  imgB: string;
  searchQuery: string;
};

const ODISHA_HIGHLIGHTS: Record<string, RegionInfo> = {
  Puri: {
    tag: 'Beach & Temple',
    season: 'Oct – Mar',
    description:
      'Iconic Bay of Bengal shoreline, Marine Drive beachfront resorts, and Shri Jagannath Temple corridor — ideal for family stays and oceanfront destination weddings.',
    imgA: '/images/dest-puri.jpg',
    imgB: '/images/wedding-beach.jpg',
    searchQuery: 'Puri',
  },
  Khordha: {
    tag: 'Bhubaneswar & Chilika',
    season: 'Year-Round',
    description:
      'Home to Bhubaneswar’s 5-star hotels, pillarless banquet halls, airport connectivity, and the serene Chilika lagoon corridor at Barkul.',
    imgA: '/images/dest-bhubaneswar.jpg',
    imgB: '/images/banquet-hall.jpg',
    searchQuery: 'Bhubaneswar',
  },
  Cuttack: {
    tag: 'Silver City & Banquets',
    season: 'Oct – Mar',
    description:
      'Historic cultural heart of Odisha offering grand marriage halls, open lawns, and twin-city hospitality alongside Bhubaneswar.',
    imgA: '/images/banquet-hall.jpg',
    imgB: '/images/dest-bhubaneswar.jpg',
    searchQuery: 'Cuttack',
  },
  Sambalpur: {
    tag: 'Western Odisha Hub',
    season: 'Oct – Mar',
    description:
      'Gateway to Hirakud Dam, Debrigarh Wildlife Sanctuary, and Sambalpuri heritage — featuring business hotels, wedding lawns, and group stays.',
    imgA: '/images/dest-konark.jpg',
    imgB: '/images/dest-chilika.jpg',
    searchQuery: 'Sambalpur',
  },
  Koraput: {
    tag: 'Highland Valleys',
    season: 'Oct – Mar',
    description:
      'Known for its tribal culture, misty Eastern Ghats valleys, Deomali peak, waterfalls, and Sabara Srikshetra — perfect for serene nature retreats.',
    imgA: '/images/dest-chilika.jpg',
    imgB: '/images/dest-konark.jpg',
    searchQuery: 'Koraput',
  },
  Ganjam: {
    tag: 'Gopalpur & Coast',
    season: 'Oct – Mar',
    description:
      'Uncrowded Bay of Bengal beaches around Gopalpur-on-Sea, heritage resorts, and tranquil seaside buyouts for families and destination weddings.',
    imgA: '/images/hero-resort.jpg',
    imgB: '/images/dest-puri.jpg',
    searchQuery: 'Gopalpur',
  },
  Kandhamal: {
    tag: 'Daringbadi Hills',
    season: 'Oct – Feb',
    description:
      'Home to Daringbadi — the Kashmir of Odisha — offering pine forests, coffee estates, and cozy boutique hill cottages for weekend escapes.',
    imgA: '/images/dest-chilika.jpg',
    imgB: '/images/hero-resort.jpg',
    searchQuery: 'Daringbadi',
  },
  Mayurbhanj: {
    tag: 'Similipal Wildlife',
    season: 'Nov – Mar',
    description:
      'Lush forest sanctuaries around Similipal National Park with eco-lodges, waterfalls, and nature resorts ideal for wildlife enthusiasts.',
    imgA: '/images/dest-konark.jpg',
    imgB: '/images/dest-chilika.jpg',
    searchQuery: 'Mayurbhanj',
  },
};

const INDIA_HIGHLIGHTS: Record<string, RegionInfo> = {
  Odisha: {
    tag: 'Our Home State · 30 Districts',
    season: 'Oct – Mar',
    description:
      'Explore 290+ stays, beachfront resorts in Puri, heritage retreats in Konark, luxury banquets in Bhubaneswar, and serene lagoons in Chilika.',
    imgA: '/images/dest-puri.jpg',
    imgB: '/images/dest-bhubaneswar.jpg',
    searchQuery: 'Odisha',
  },
  Goa: {
    tag: 'Beaches & Weddings',
    season: 'Nov – Feb',
    description:
      'Private coastal lawns, boutique villas, and sun-drenched beachfront resorts curated for holidays and multi-day destination weddings.',
    imgA: '/images/wedding-beach.jpg',
    imgB: '/images/hero-resort.jpg',
    searchQuery: 'Goa',
  },
  Rajasthan: {
    tag: 'Royal Palace Weddings',
    season: 'Oct – Mar',
    description:
      'Heritage courtyards, grand forts, and luxury palace hotels across Udaipur, Jaipur, and Jaisalmer for unforgettable royal celebrations.',
    imgA: '/images/dest-konark.jpg',
    imgB: '/images/banquet-hall.jpg',
    searchQuery: 'Jaipur',
  },
  Kerala: {
    tag: 'Backwaters & Wellness',
    season: 'Oct – Mar',
    description:
      'Tranquil backwaters in Alleppey, misty tea gardens in Munnar, and luxury Ayurvedic resorts designed for soulful escapes.',
    imgA: '/images/dest-chilika.jpg',
    imgB: '/images/hero-resort.jpg',
    searchQuery: 'Kerala',
  },
  'Himachal Pradesh': {
    tag: 'Mountain Retreats',
    season: 'Mar – Jun / Oct – Feb',
    description:
      'Scenic pine-valley resorts and boutique mountain lodges across Shimla and Manali for family holidays and intimate celebrations.',
    imgA: '/images/dest-konark.jpg',
    imgB: '/images/dest-chilika.jpg',
    searchQuery: 'Manali',
  },
  Uttarakhand: {
    tag: 'Riverside & Hills',
    season: 'Oct – Apr',
    description:
      'Spiritual riverfront retreats in Rishikesh, lake escapes in Nainital, and Himalayan boutique stays with curated hospitality.',
    imgA: '/images/dest-chilika.jpg',
    imgB: '/images/hero-resort.jpg',
    searchQuery: 'Rishikesh',
  },
  'West Bengal': {
    tag: 'Metro & Heritage',
    season: 'Oct – Mar',
    description:
      'Luxury city hotels in Kolkata, colonial heritage stays, and coastal weekend getaways with fast access across Eastern India.',
    imgA: '/images/dest-bhubaneswar.jpg',
    imgB: '/images/banquet-hall.jpg',
    searchQuery: 'Kolkata',
  },
};

function getRegionInfo(mode: MapMode, name: string): RegionInfo {
  const dict = mode === 'odisha' ? ODISHA_HIGHLIGHTS : INDIA_HIGHLIGHTS;
  if (dict[name]) return dict[name];
  return {
    tag: mode === 'odisha' ? 'Odisha District' : 'India Destination',
    season: 'Oct – Mar',
    description:
      mode === 'odisha'
        ? `Discover verified hotels, family lodges, banquet halls, and event venues across ${name}, Odisha — backed by direct availability checks and written quotations.`
        : `Explore curated hotels, luxury resorts, and destination wedding venues across ${name}, India through Hotel Travel Mitra’s concierge booking desk.`,
    imgA: mode === 'odisha' ? '/images/dest-puri.jpg' : '/images/hero-resort.jpg',
    imgB: '/images/banquet-hall.jpg',
    searchQuery: name,
  };
}

function getRegionHighlights(mode: MapMode, name: string): { idealFor: string; highlights: string[] } {
  const map: Record<string, { idealFor: string; highlights: string[] }> = {
    Puri: {
      idealFor: 'Beach Resorts & Weddings',
      highlights: [
        'Marine Drive beachfront resorts & sea-facing suites',
        'Family stays near Shri Jagannath Temple corridor',
        'Oceanfront wedding lawns & group room blocks',
      ],
    },
    Khordha: {
      idealFor: 'Luxury Hotels & Banquets',
      highlights: [
        '5-star business hotels near Biju Patnaik Airport',
        'Grand pillarless banquet halls & MICE conference venues',
        'Chilika lagoon retreats along Barkul waterfront',
      ],
    },
    Cuttack: {
      idealFor: 'Banquets & Family Celebrations',
      highlights: [
        'Spacious marriage halls & reception lawns',
        'Twin-city corporate & group stay connectivity',
        'Dedicated catering & wedding vendor coordination',
      ],
    },
    Sambalpur: {
      idealFor: 'Business & Heritage Stays',
      highlights: [
        'Group stays near Hirakud Dam & Debrigarh sanctuary',
        'AC banquet venues for weddings & corporate summits',
        'Transparent GST-compliant corporate invoicing',
      ],
    },
    Koraput: {
      idealFor: 'Nature & Offbeat Escapes',
      highlights: [
        'Scenic Eastern Ghats valley resorts & eco-cottages',
        'Proximity to Deomali peak & Sabara Srikshetra',
        'Curated family & private group itineraries',
      ],
    },
    Ganjam: {
      idealFor: 'Quiet Seaside Getaways',
      highlights: [
        'Gopalpur-on-Sea heritage beach resorts',
        'Peaceful coastal lawns for intimate weddings',
        'Relaxed weekend packages & verified tariffs',
      ],
    },
    Odisha: {
      idealFor: 'Stays, Weddings & MICE',
      highlights: [
        '30 districts from Puri beaches to Daringbadi hills',
        '290+ listed hotels, resorts & banquet properties',
        'Direct concierge availability check before payment',
      ],
    },
    Goa: {
      idealFor: 'Beach Weddings & Resorts',
      highlights: [
        'Private coastal lawns & boutique pool villas',
        'Multi-day destination wedding buyout packages',
        'Airport transfers & group room block negotiation',
      ],
    },
    Rajasthan: {
      idealFor: 'Palace & Heritage Weddings',
      highlights: [
        'Royal fort & courtyard properties across Jaipur & Udaipur',
        'Grand multi-day wedding venues & guest suites',
        'Custom decor, catering & hospitality coordination',
      ],
    },
    Kerala: {
      idealFor: 'Wellness & Backwaters',
      highlights: [
        'Alleppey backwater resorts & Munnar tea-hill retreats',
        'Curated honeymoon & family holiday packages',
        'Verified room plans with transparent tax breakdowns',
      ],
    },
  };
  return (
    map[name] || {
      idealFor: mode === 'odisha' ? 'Regional Stays & Events' : 'Hotels & Celebrations',
      highlights: [
        `Curated hotels, resorts & banquet venues in ${name}`,
        'Verified availability & written GST-inclusive quotes',
        'Dedicated concierge desk for group & wedding bookings',
      ],
    }
  );
}

export function InteractiveIndiaOdishaMap() {
  const [mode, setMode] = useState<MapMode>('odisha');
  const [selectedIndia, setSelectedIndia] = useState('Odisha');
  const [selectedOdisha, setSelectedOdisha] = useState('Sambalpur');

  const indiaRegions = indiaMapData.items as MapRegion[];
  const odishaRegions = odishaMapData.items as MapRegion[];

  const activeRegions = mode === 'india' ? indiaRegions : odishaRegions;
  const activeViewBox = mode === 'india' ? indiaMapData.viewBox : odishaMapData.viewBox;
  const selectedName = mode === 'india' ? selectedIndia : selectedOdisha;

  const info = useMemo(() => getRegionInfo(mode, selectedName), [mode, selectedName]);
  const extras = useMemo(() => getRegionHighlights(mode, selectedName), [mode, selectedName]);

  const handleSelect = (name: string) => {
    if (mode === 'india') {
      setSelectedIndia(name);
      if (name === 'Odisha') {
        setMode('odisha');
      }
    } else {
      setSelectedOdisha(name);
    }
  };

  return (
    <section className="relative bg-gradient-to-br from-[#07161E] via-[#0B232B] to-[#0E2F2A] text-white py-16 lg:py-24 overflow-hidden">
      {/* Crossfading subtle backdrop */}
      <AnimatePresence mode="sync">
        <motion.div
          key={`${mode}-${selectedName}`}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 0.2, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 pointer-events-none"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={info.imgA} alt="" aria-hidden className="h-full w-full object-cover" />
        </motion.div>
      </AnimatePresence>
      {/* Subtle Architectural Dot-Grid Overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: 'radial-gradient(rgba(214,183,122,0.75) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      {/* Drifting Ambient Gradient Orbs */}
      <motion.div
        animate={{ x: [0, 28, 0], y: [0, -18, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-[#14B8A6]/20 blur-[90px]"
      />
      <motion.div
        animate={{ x: [0, -24, 0], y: [0, 22, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -right-20 bottom-10 h-96 w-96 rounded-full bg-[#D6B77A]/18 blur-[100px]"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 28%, rgba(20,184,166,0.24), transparent 45%), radial-gradient(circle at 82% 72%, rgba(214,183,122,0.2), transparent 46%), linear-gradient(180deg, rgba(7,22,30,0.88), rgba(11,35,43,0.7), rgba(10,32,32,0.94))',
        }}
      />

      <div className="container-luxury relative z-10 space-y-6">
        {/* Compact Platform Coverage KPIs */}
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-bold uppercase tracking-wider">
          <span className="rounded-full bg-white/10 border border-teal-300/30 px-3 py-1 text-teal-100 backdrop-blur-sm">
            36 Indian States &amp; UTs
          </span>
          <span className="rounded-full bg-white/10 border border-amber-300/35 px-3 py-1 text-amber-200 backdrop-blur-sm">
            30 Odisha Districts
          </span>
          <span className="rounded-full bg-white/10 border border-emerald-300/30 px-3 py-1 text-emerald-200 backdrop-blur-sm">
            290+ Listed Properties
          </span>
          <span className="rounded-full bg-white/10 border border-white/20 px-3 py-1 text-white/90 backdrop-blur-sm">
            Direct Concierge Quotes
          </span>
        </div>

        {/* Header + India / Odisha Map Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="h-1 w-12 rounded-full bg-gradient-to-r from-[#2DD4BF] via-[#D6B77A] to-[#087E83]" />
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              {mode === 'odisha' ? 'Explore Odisha Destinations' : 'Explore India Destinations'}
            </h2>
            <p className="text-sm text-teal-100/80">
              {mode === 'odisha'
                ? 'Interactive 30-district Odisha map · Select any district to discover stays & wedding venues'
                : 'Interactive India states map · Click Odisha to drill into all 30 districts'}
            </p>
          </div>

          <div className="inline-flex rounded-full bg-[#07161E]/80 border border-teal-400/35 p-1 backdrop-blur-md self-start md:self-auto shadow-lg">
            <button
              type="button"
              onClick={() => setMode('india')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all',
                mode === 'india'
                  ? 'bg-gradient-to-r from-[#087E83] to-[#14B8A6] text-white shadow-md'
                  : 'text-teal-100/75 hover:text-white',
              )}
            >
              <Globe2 className="h-3.5 w-3.5" /> India Map
            </button>
            <button
              type="button"
              onClick={() => setMode('odisha')}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all',
                mode === 'odisha'
                  ? 'bg-gradient-to-r from-[#087E83] to-[#14B8A6] text-white shadow-md'
                  : 'text-teal-100/75 hover:text-white',
              )}
            >
              <Compass className="h-3.5 w-3.5" /> Odisha (30 Districts)
            </button>
          </div>
        </div>

        {/* Scrollable Pill Strip of All Regions */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {activeRegions.map((r) => {
            const active = r.name === selectedName;
            return (
              <button
                key={r.name}
                type="button"
                onClick={() => handleSelect(r.name)}
                className={cn(
                  'shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider border transition-all',
                  active
                    ? 'bg-gradient-to-r from-[#D6B77A] to-[#C6A15B] border-amber-200 text-[#0B232B] shadow-[0_0_18px_rgba(214,183,122,0.45)]'
                    : 'bg-[#0C222A]/85 border-teal-400/25 text-teal-50/80 hover:border-[#D6B77A] hover:text-white',
                )}
              >
                {r.name}
              </button>
            );
          })}
        </div>

        {/* MAIN 2-COL: MAP ON LEFT, DETAILS CARD ON RIGHT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT: Real GeoJSON Choropleth SVG Map */}
          <div className="lg:col-span-7 rounded-2xl bg-[#081A22]/85 border border-teal-400/30 p-4 sm:p-5 backdrop-blur-md flex flex-col justify-between gap-3 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#F6D38A]">
                <Compass className="h-4 w-4 text-[#2DD4BF]" />
                {mode === 'odisha' ? 'Odisha — All 30 Districts' : 'India — States & Union Territories'}
              </span>
              {mode === 'odisha' && (
                <button
                  type="button"
                  onClick={() => setMode('india')}
                  className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 hover:bg-teal-500/30 border border-teal-300/30 px-3 py-1 text-[10px] font-bold text-teal-100 transition-colors"
                >
                  <ArrowLeft className="h-3 w-3" /> Back to India Map
                </button>
              )}
            </div>

            <div className="relative w-full flex-1 min-h-[340px] sm:min-h-[430px] flex items-center justify-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.svg
                  key={mode}
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.04 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  viewBox={activeViewBox}
                  className="w-full h-full max-h-[460px] select-none drop-shadow-[0_12px_32px_rgba(20,184,166,0.16)]"
                  role="img"
                  aria-label={mode === 'odisha' ? 'Interactive map of Odisha 30 districts' : 'Interactive map of India states'}
                >
                  <defs>
                    <linearGradient id="tmActiveRegionGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#14B8A6" />
                      <stop offset="55%" stopColor="#087E83" />
                      <stop offset="100%" stopColor="#D6B77A" />
                    </linearGradient>
                  </defs>

                  {activeRegions.map((r) => {
                    const active = r.name === selectedName;
                    return (
                      <path
                        key={r.name}
                        d={r.d}
                        onClick={() => handleSelect(r.name)}
                        className="cursor-pointer transition-all duration-200 hover:fill-[#14B8A6]/45 hover:stroke-[#F6D38A]"
                        fill={active ? 'url(#tmActiveRegionGrad)' : 'rgba(13,40,48,0.85)'}
                        stroke={active ? '#F6D38A' : 'rgba(94,234,212,0.55)'}
                        strokeWidth={active ? (mode === 'odisha' ? 2.5 : 2) : 0.95}
                        strokeLinejoin="round"
                      />
                    );
                  })}

                  {/* Pulsing Beacon Ring on Active Region */}
                  {activeRegions
                    .filter((r) => r.name === selectedName)
                    .map((r) => (
                      <g key={`pulse-${r.name}`} pointerEvents="none">
                        <circle cx={r.cx} cy={r.cy} r="10" fill="rgba(246,211,138,0.35)">
                          <animate attributeName="r" values="6;22;6" dur="2.3s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.75;0.05;0.75" dur="2.3s" repeatCount="indefinite" />
                        </circle>
                      </g>
                    ))}

                  {/* Crisp labels layered above paths */}
                  {activeRegions.map((r) => {
                    const active = r.name === selectedName;
                    if (
                      mode === 'india' &&
                      !['Odisha', 'Goa', 'Rajasthan', 'Kerala', 'Maharashtra', 'Gujarat', 'West Bengal', 'Karnataka', 'Tamil Nadu', 'Uttar Pradesh', 'Madhya Pradesh', 'Assam', 'Jammu and Kashmir', 'Himachal Pradesh', 'Uttarakhand'].includes(r.name) &&
                      !active
                    ) {
                      return null;
                    }
                    return (
                      <text
                        key={`lbl-${r.name}`}
                        x={r.cx}
                        y={r.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        pointerEvents="none"
                        fill={active ? '#FFFFFF' : 'rgba(224,247,245,0.86)'}
                        fontSize={mode === 'odisha' ? (active ? '11.5' : '7.7') : active ? '11' : '8.4'}
                        fontWeight={active ? '800' : '600'}
                        style={{
                          letterSpacing: '0.03em',
                          paintOrder: 'stroke',
                          stroke: active ? 'rgba(7,22,30,0.9)' : 'rgba(7,22,30,0.92)',
                          strokeWidth: active ? '3.2px' : '2.1px',
                        }}
                      >
                        {r.name.toUpperCase()}
                      </text>
                    );
                  })}
                </motion.svg>
              </AnimatePresence>
            </div>

            <div className="rounded-xl bg-[#06141B]/85 border border-teal-400/25 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span>
                Active: <strong className="text-[#F6D38A]">{selectedName}</strong>
              </span>
              <span className="text-[#2DD4BF] font-semibold">
                {mode === 'odisha'
                  ? 'Click any district to explore stays & venues'
                  : 'Click Odisha to open all 30 districts'}
              </span>
            </div>
          </div>

          {/* RIGHT: Active Region Showcase Card */}
          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${mode}-${selectedName}`}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-2xl bg-[#0B222A]/92 border border-[#D6B77A]/40 p-6 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)] backdrop-blur-md flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="h-11 w-11 rounded-xl bg-gradient-to-br from-[#14B8A6] to-[#087E83] flex items-center justify-center shadow-lg ring-2 ring-[#D6B77A]/40">
                        <MapPin className="h-5 w-5 text-white" />
                      </span>
                      <div>
                        <h3 className="font-serif text-2xl font-bold text-white uppercase tracking-wide">
                          {selectedName}
                        </h3>
                        <p className="text-xs text-[#2DD4BF] font-semibold">{info.tag}</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#D6B77A]/15 border border-[#D6B77A]/50 px-3 py-1 text-[10px] font-bold text-[#F6D38A] shrink-0">
                      {info.season}
                    </span>
                  </div>

                  <p className="text-sm text-teal-50/90 leading-relaxed">{info.description}</p>

                  {/* Ideal For Strip */}
                  <div className="rounded-xl bg-white/[0.06] border border-teal-400/20 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="text-white/65 uppercase text-[10px] tracking-wider font-semibold">Ideal For</span>
                    <span className="font-bold text-[#F6D38A]">{extras.idealFor}</span>
                  </div>

                  {/* Curated Destination Highlights */}
                  <ul className="space-y-1.5 text-xs text-teal-50/90">
                    {extras.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#2DD4BF] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="grid grid-cols-2 gap-3">
                    <motion.div whileHover={{ scale: 1.03 }} className="relative h-28 rounded-xl overflow-hidden border border-teal-400/25 shadow-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={info.imgA} alt={selectedName} className="h-full w-full object-cover" />
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.03 }} className="relative h-28 rounded-xl overflow-hidden border border-teal-400/25 shadow-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={info.imgB} alt={`${selectedName} events`} className="h-full w-full object-cover" />
                    </motion.div>
                  </div>

                  {/* Quick Category Shortcuts */}
                  <div className="grid grid-cols-3 gap-2 text-[10px] font-bold">
                    <Link
                      href={`/hotels?search=${encodeURIComponent(info.searchQuery)}`}
                      className="rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 py-2 text-center text-white transition-colors"
                    >
                      Hotels
                    </Link>
                    <Link
                      href={`/weddings?city=${encodeURIComponent(info.searchQuery)}`}
                      className="rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 py-2 text-center text-amber-200 transition-colors"
                    >
                      Weddings
                    </Link>
                    <Link
                      href={`/banquets?city=${encodeURIComponent(info.searchQuery)}`}
                      className="rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 py-2 text-center text-teal-200 transition-colors"
                    >
                      Banquets
                    </Link>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Link
                    href={`/hotels?search=${encodeURIComponent(info.searchQuery)}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#D6B77A] via-[#E2C58A] to-[#C6A15B] hover:brightness-105 py-3.5 px-5 text-xs font-extrabold uppercase tracking-widest text-[#0B232B] shadow-lg transition-all"
                  >
                    Explore {selectedName} Stays <ArrowRight className="h-4 w-4" />
                  </Link>
                  {mode === 'india' && selectedName === 'Odisha' && (
                    <button
                      type="button"
                      onClick={() => setMode('odisha')}
                      className="w-full rounded-xl border border-teal-400/40 bg-teal-500/10 hover:bg-teal-500/20 py-2.5 text-xs font-bold text-teal-100 transition-colors"
                    >
                      Open 30-District Odisha Map →
                    </button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
