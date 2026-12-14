import type { SeoLandingPage } from './seo-pages';

export interface SeoRichContent {
  directAnswer: string;
  overviewParagraphs: string[];
  planningRows: Array<{ label: string; value: string }>;
  selectionChecklist: string[];
  seasonalTip: { heading: string; body: string };
  faqs: Array<{ q: string; a: string }>;
}

/** Deterministic string hash so each keyword page gets consistent, varied phrasing. */
function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pick<T>(arr: T[], hash: number, offset = 0): T {
  return arr[(hash + offset) % arr.length];
}

function getRegionProfile(page: SeoLandingPage) {
  const k = page.keyword.toLowerCase();
  const loc = page.cityFilter || 'Odisha & India';

  if (k.includes('puri') || k.includes('jagannath') || k.includes('rath yatra')) {
    return {
      regionName: 'Puri, Odisha',
      bestSeason: 'October to March (Rath Yatra peaks in June–July)',
      leadTime: '3–6 weeks for holidays; 2–4 months for Rath Yatra & weddings',
      idealDuration: '2 to 4 nights',
      highlight: 'Golden Beach shoreline, Marine Drive resort corridor, and proximity to Shri Jagannath Temple',
      tip: 'For peak pilgrimage dates such as Rath Yatra and winter coastal weekends, request room verification early to lock confirmed check-in windows and transparent cancellation terms.',
    };
  }
  if (k.includes('bhubaneswar') || k.includes('patia') || k.includes('jaydev') || k.includes('kiit') || k.includes('infocity') || k.includes('lingaraj')) {
    return {
      regionName: 'Bhubaneswar, Odisha',
      bestSeason: 'Year-round for business; October to March for sightseeing & weddings',
      leadTime: '1–3 weeks for corporate stays; 2–5 months for banquet halls',
      idealDuration: '1 to 3 nights',
      highlight: 'Biju Patnaik International Airport connectivity, Jaydev Vihar/Patia commercial corridors, and Kalinga temple heritage',
      tip: 'Choose Patia or Infocity for IT/university visits, Jaydev Vihar for 5-star business stays and banquets, and central corridors for quick airport and railway access.',
    };
  }
  if (k.includes('konark') || k.includes('chandrabhaga')) {
    return {
      regionName: 'Konark, Odisha',
      bestSeason: 'October to March (Konark Dance Festival in December)',
      leadTime: '2–5 weeks before weekends and festival dates',
      idealDuration: '1 to 2 nights (often paired with Puri)',
      highlight: 'UNESCO-listed Sun Temple, serene Chandrabhaga Beach, and the scenic Marine Drive coastal stretch',
      tip: 'Pair a Konark heritage stay with a Puri beachfront resort for an effortless two-stop Golden Triangle Odisha itinerary.',
    };
  }
  if (k.includes('chilika') || k.includes('satapada') || k.includes('barkul')) {
    return {
      regionName: 'Chilika Lake, Odisha',
      bestSeason: 'November to February (peak migratory bird season)',
      leadTime: '2–4 weeks for winter weekends & family cottages',
      idealDuration: '1 to 3 nights',
      highlight: 'Asia’s largest coastal brackish lagoon, dolphin sighting zones, and quiet waterfront retreats',
      tip: 'Confirm boating access points (Barkul, Rambha, or Satapada) and included meal plans when comparing lagoon properties.',
    };
  }
  if (k.includes('daringbadi') || k.includes('koraput') || k.includes('similipal') || k.includes('bhitarkanika') || k.includes('satkosia') || k.includes('debrigarh')) {
    return {
      regionName: `${loc}, Odisha`,
      bestSeason: 'October to March for pleasant weather & wildlife access',
      leadTime: '3–6 weeks for limited eco-cottages and forest lodges',
      idealDuration: '2 to 3 nights',
      highlight: 'cool highlands, eco-forest sanctuaries, waterfalls, and low-density nature stays',
      tip: 'Eco-lodges and hill cottages operate limited room inventory — always verify live room availability, road connectivity, and meal inclusions before finalizing travel.',
    };
  }
  if (k.includes('gopalpur') || k.includes('chandipur') || k.includes('talasari') || k.includes('paradip')) {
    return {
      regionName: `${loc}, Coastal Odisha`,
      bestSeason: 'October to March for calm seaside weather',
      leadTime: '2–4 weeks for sea-facing rooms and holiday weekends',
      idealDuration: '2 to 3 nights',
      highlight: 'uncrowded Bay of Bengal beaches, relaxed seaside promenades, and sunrise views',
      tip: 'Request sea-facing room confirmation, parking availability, and early check-in policies in writing during holiday weekends.',
    };
  }
  if (k.includes('goa') || k.includes('baga') || k.includes('anjuna')) {
    return {
      regionName: `${loc}, Goa`,
      bestSeason: 'November to February (pleasant coast & peak wedding season)',
      leadTime: '2–6 months for destination weddings & winter buyouts',
      idealDuration: '3 to 5 nights',
      highlight: 'private coastal lawns, boutique resorts, and multi-day destination wedding infrastructure',
      tip: 'For wedding groups in Goa, negotiate multi-room block minimums, airport transfer coordination, and sound-curfew guidelines upfront.',
    };
  }
  if (k.includes('udaipur') || k.includes('jaipur') || k.includes('jaisalmer') || k.includes('pushkar')) {
    return {
      regionName: `${loc}, Rajasthan`,
      bestSeason: 'October to March for royal heritage & outdoor celebrations',
      leadTime: '4–8 months for palace wedding venues and peak dates',
      idealDuration: '2 to 4 nights',
      highlight: 'palatial courtyards, heritage hospitality, and grand multi-day celebration backdrops',
      tip: 'Confirm courtyard capacities, heritage buyout clauses, and catering vendor rules in writing before reserving celebration dates.',
    };
  }
  return {
    regionName: loc,
    bestSeason: 'October to March (peak travel & celebration window across most regions)',
    leadTime: '2–6 weeks for leisure stays; 2–6 months for group blocks & events',
    idealDuration: '2 to 4 nights',
    highlight: 'verified hospitality options curated for families, business guests, and group celebrations',
    tip: 'Share your exact travel dates, room count, and meal preferences in one enquiry so our desk can verify real availability and compare total GST-inclusive tariffs.',
  };
}

export function buildSeoRichContent(page: SeoLandingPage): SeoRichContent {
  const hash = stableHash(page.slug);
  const k = page.keyword.toLowerCase();
  const prettyKw = page.keyword.charAt(0).toUpperCase() + page.keyword.slice(1);
  const profile = getRegionProfile(page);

  const isNri = k.includes('nri') || k.includes('foreigner') || k.includes('international') || k.includes('overseas');
  const isCeremony = k.includes('haldi') || k.includes('mehendi') || k.includes('sangeet') || k.includes('engagement') || k.includes('birthday') || k.includes('anniversary') || k.includes('reception');
  const isPricingOrPkg = k.includes('price') || k.includes('cost') || k.includes('per plate') || k.includes('package') || k.includes('lakh') || k.includes('rental charge') || k.includes('quotation');
  const isGuide = k.includes('how to') || k.includes('guide') || k.includes('checklist') || k.includes(' vs ') || k.includes('questions to ask') || k.includes('compared');
  const isWedding = Boolean(page.weddingOnly) || isNri || isCeremony || k.includes('wedding') || k.includes('banquet') || k.includes('reception') || k.includes('mandap') || k.includes('marriage');
  const isBusiness = k.includes('business') || k.includes('corporate') || k.includes('conference') || k.includes('meeting') || k.includes('boardroom') || k.includes('seminar') || k.includes('exhibition') || k.includes('mice') || k.includes('infocity') || k.includes('airport');
  const isBudget = k.includes('under 1000') || k.includes('under 1500') || k.includes('under 2000') || k.includes('under 3000') || k.includes('budget') || k.includes('affordable');
  const isLuxury = k.includes('luxury') || k.includes('5 star') || k.includes('five star') || k.includes('royal') || k.includes('palace') || k.includes('private pool') || k.includes('boutique');

  const directAnswerOpeners = [
    `To plan and book ${page.keyword} with complete confidence, submit a free Hotel Travel Mitra enquiry specifying your dates, guest count, and preferences.`,
    `Finding reliable ${page.keyword} starts with verified availability and transparent pricing rather than unconfirmed online listings.`,
    `Hotel Travel Mitra helps families, couples, and corporate teams shortlist and confirm ${page.keyword} through a direct venue-verification workflow.`,
  ];

  const directAnswer = `${pick(directAnswerOpeners, hash)} Our concierge desk checks live room and venue inventory, per-plate catering rates, GST breakdowns, and cancellation rules directly with partnered properties in ${profile.regionName} before issuing a written quotation — ensuring you never pay for an unverified slot.`;

  const p1Templates = [
    `${prettyKw} continues to attract guests seeking a balanced mix of location convenience, transparent pricing, and dependable hospitality. Anchored around ${profile.highlight}, properties in this category serve both intimate celebrations and large multi-day itineraries across ${profile.regionName}.`,
    `Choosing the right option among ${page.keyword} depends on more than a headline tariff. Venue layout, verified seating capacities, indoor/outdoor backup plans, catering flexibility, and honest cancellation policies shape the entire experience in ${profile.regionName}.`,
    `Across ${profile.regionName}, demand for ${page.keyword} peaks sharply around auspicious wedding dates, long weekends, and corporate summit calendars. Working with an enquiry-led hospitality concierge helps you compare real room categories, venue rentals, and group terms side by side.`,
  ];

  const p2 = isNri
    ? `For NRI and international families planning ${page.keyword}, Hotel Travel Mitra provides a single on-ground desk coordinating airport pickups, multi-day resort buyouts, bilingual guest hospitality, Odia & multi-cuisine catering menus, and clear milestone-based payment schedules. Every venue contract and room-block hold is verified directly with the property before any remittance is requested.`
    : isGuide
      ? `When researching ${page.keyword}, focus on verifiable decision criteria: real indoor and outdoor capacities, peak vs off-peak date pricing, catering guarantees (veg, non-veg, Jain, vegan), room-block commitments, sound curfew hours, and written cancellation terms. Hotel Travel Mitra compares partnered venues transparently so families and planners can shortlist faster without surprise fees.`
      : isPricingOrPkg && isWedding
        ? `Actual pricing for ${page.keyword} varies by season, guest count, venue type (lawn, banquet, poolside, or beachfront), catering tier, and number of event days. Rather than publishing misleading estimates, Hotel Travel Mitra requests live customized quotations directly from each venue — itemizing venue rental, per-plate menus, decoration, accommodation blocks, GST, and advance deposit schedules.`
        : isCeremony
          ? `Planning ${page.keyword} involves matching the ceremony vibe — whether vibrant sunlit lawns for Haldi/Mehendi, AC ballrooms with LED walls for Sangeet nights, or elegant reception stages — with convenient guest accommodation and catering. Hotel Travel Mitra verifies venue setup times, decor rules, AV support, and per-plate menu inclusions directly with each property.`
          : isWedding
            ? `For destination weddings, receptions, and multi-day family functions, Hotel Travel Mitra coordinates venue shortlists, indoor banquet capacities, outdoor lawn availability, and negotiated multi-room guest blocks under one point of contact. Catering rules, mandap/stage decor coordination, bridal suites, and vendor schedules are verified directly with each venue before confirmation.`
            : isBusiness
              ? `Corporate teams and MICE planners booking ${page.keyword} benefit from verified conference room capacities (theatre, cluster, classroom, boardroom, U-shape), AV equipment checks (projectors, LED displays, mics, high-speed Wi-Fi), tea/lunch packages, and GST-compliant consolidated billing. All event terms are documented clearly prior to approval.`
              : isBudget
                ? `Value-focused travelers comparing ${page.keyword} should always review total payable tariffs including taxes, extra-guest charges, and breakfast inclusions. Hotel Travel Mitra helps identify clean, well-located properties without hidden fees or last-minute check-in surprises.`
                : isLuxury
                  ? `Guests seeking elevated comfort through ${page.keyword} prioritize spacious room configurations, attentive service, wellness or pool amenities, and peaceful surroundings. Our concierge checks suite availability, upgrade possibilities, and tailored stay inclusions directly with partner desks.`
                  : `Whether traveling with family, as a couple, or as part of a larger group, comparing verified room capacities, neighborhood convenience, and total tax-inclusive pricing saves both time and stress. Every quotation issued by Hotel Travel Mitra reflects direct communication with the property.`;

  const p3 = `Unlike speculative instant-booking portals that can leave travelers facing overbooked rooms or unavailable event lawns during peak seasons, Hotel Travel Mitra marks a reservation as confirmed only after you approve the written quotation and the property confirms inventory directly.`;

  const planningRows: Array<{ label: string; value: string }> = [
    { label: 'Focus Area / Region', value: profile.regionName },
    { label: 'Best Season to Visit', value: profile.bestSeason },
    {
      label: 'Recommended Duration',
      value: isNri
        ? '3 to 4 event days (airport transfers + resort room block)'
        : isWedding
          ? '2 to 3 event days (multi-room guest block)'
          : isBusiness
            ? 'Half-day, full-day, or 2-day offsite retreat'
            : profile.idealDuration,
    },
    { label: 'Suggested Booking Lead Time', value: profile.leadTime },
    {
      label: 'Pricing Structure',
      value: isWedding
        ? 'Customized per-plate, venue rental & multi-day package quotes'
        : isBusiness
          ? 'Hourly, half-day, full-day, or per-person MICE package'
          : 'Transparent GST-inclusive quotation (zero hidden markups)',
    },
    { label: 'Booking Model', value: 'Free enquiry → Direct venue check → Written quote → Confirmation' },
  ];

  const selectionChecklist = isBusiness
    ? [
        'Match seating layout capacity (Theatre, Cluster, Classroom, Boardroom, U-Shape).',
        'Verify AV essentials: projector, LED wall, microphones, podium, Wi-Fi & backup power.',
        'Confirm half-day/full-day catering breaks (tea/snacks, buffet lunch, plated dinner).',
        'Check room-block rates and airport/railway transfer options for visiting delegates.',
        'Request GST-compliant consolidated corporate invoicing and payment terms.',
        'Confirm setup/cleanup buffer windows and vendor access rules.',
      ]
    : isWedding
      ? [
          'Confirm indoor banquet backup capacity alongside outdoor lawns or beach spaces.',
          'Verify minimum room-block commitment, bridal/groom suites & complimentary stays.',
          'Check in-house vs external catering rules (Veg, Non-Veg, Jain, Odia, multi-cuisine).',
          'Confirm outside decorator access, DJ/sound curfew hours & fireworks permissions.',
          'Request itemized advance payment schedules, security deposits & cancellation rules.',
          'Ensure ample guest parking, green rooms, and senior-friendly accessibility.',
        ]
      : [
          'Verify exact distance to beaches, temples, airports, or business hubs.',
          'Confirm bed configuration, extra-mattress charges, and child-stay policy.',
          'Compare room-only versus breakfast/half-board meal plan totals.',
          'Review official check-in/out times and early arrival availability.',
          'Check GST billing details if claiming corporate travel reimbursement.',
          'Read peak-date cancellation and refund clauses before making payment.',
        ];

  const faqs = [
    {
      q: `How do I enquire about or book ${page.keyword} on Hotel Travel Mitra?`,
      a: `Browse matched properties or submit a free enquiry with your event/travel dates, guest count, and budget. Hotel Travel Mitra verifies live availability directly with the property in ${profile.regionName} and shares a transparent written quotation before confirming.`,
    },
    {
      q: `Are venues or rooms for ${page.keyword} confirmed instantly online?`,
      a: `No. To prevent overbooking surprises, Hotel Travel Mitra follows a disciplined enquiry-led verification model. Rooms, lawns, and banquet halls are marked confirmed only after direct property sign-off, quotation approval, and payment verification.`,
    },
    {
      q: `What is the best time to plan ${page.keyword}?`,
      a: `The ideal window for ${profile.regionName} is typically ${profile.bestSeason}. For peak holidays, auspicious wedding dates, or large summits, we recommend enquiring ${profile.leadTime}.`,
    },
    {
      q: isWedding
        ? `Can we get custom catering, decor, and multi-room wedding packages for ${page.keyword}?`
        : `Can I get negotiated group rates or packages for ${page.keyword}?`,
      a: isWedding
        ? `Yes. Our weddings & events desk coordinates multi-day packages including venue rentals, veg/non-veg/Jain/Odia catering, mandap & stage decoration, bridal suites, and negotiated guest room blocks directly with partnered properties.`
        : `Yes. For multi-room family trips, corporate offsites, conferences, or celebrations, our concierge desk negotiates custom block tariffs, meal inclusions, and flexible hold options directly with partnered properties.`,
    },
    {
      q: `Are GST invoices, itemized quotes, and clear cancellation terms provided?`,
      a: `Yes. Every written quotation itemizes venue or room rates, catering/per-plate charges, applicable taxes, deposit schedules, and exact cancellation or refund terms upfront with zero hidden fees.`,
    },
    {
      q: `Does submitting an enquiry for ${page.keyword} cost anything?`,
      a: `No. Requesting availability checks, venue shortlists, and customized quotations on Hotel Travel Mitra is completely free with no obligation to book.`,
    },
  ];

  return {
    directAnswer,
    overviewParagraphs: [pick(p1Templates, hash, 1), p2, p3],
    planningRows,
    selectionChecklist,
    seasonalTip: {
      heading: `Local Planning Tip for ${profile.regionName}`,
      body: profile.tip,
    },
    faqs,
  };
}
