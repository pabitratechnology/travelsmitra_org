import { WEDDING_EVENTS_SEO_BUCKETS } from '@/lib/wedding-events-seo';

export interface SeoLandingPage {
  slug: string;
  keyword: string;
  title: string;
  description: string;
  categoryGroup: string;
  cityFilter?: string;
  hotelCategory?: string;
  starRating?: number;
  weddingOnly?: boolean;
  heroImage: string;
  intro: string;
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function titleCase(str: string): string {
  return str
    .split(/\s+/)
    .map((w) => (w.length > 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');
}

function pickHeroImage(keyword: string): string {
  const k = keyword.toLowerCase();
  if (k.includes('wedding') || k.includes('honeymoon') || k.includes('mandap')) return '/images/wedding-beach.jpg';
  if (k.includes('banquet') || k.includes('conference') || k.includes('corporate') || k.includes('event')) return '/images/banquet-hall.jpg';
  if (k.includes('puri') || k.includes('beach') || k.includes('chandipur') || k.includes('gopalpur')) return '/images/dest-puri.jpg';
  if (k.includes('chilika') || k.includes('lake') || k.includes('satapada') || k.includes('hirakud')) return '/images/dest-chilika.jpg';
  if (k.includes('konark') || k.includes('heritage') || k.includes('temple') || k.includes('lalitgiri') || k.includes('ratnagiri')) return '/images/dest-konark.jpg';
  if (k.includes('goa')) return '/images/dest-goa.jpg';
  if (k.includes('bhubaneswar') || k.includes('patia') || k.includes('jaydev') || k.includes('kiit')) return '/images/dest-bhubaneswar.jpg';
  if (k.includes('luxury') || k.includes('5 star') || k.includes('suite')) return '/images/luxury-suite.jpg';
  return '/images/hero-resort.jpg';
}

const CORE_KEYWORDS: { group: string; list: string[] }[] = [
  {
    group: 'Hotel Booking & Stays',
    list: [
      'hotel booking', 'online hotel booking', 'book hotels online', 'hotel reservation',
      'hotel booking website', 'hotel booking platform', 'best hotel booking website',
      'hotels in India', 'best hotels in India', 'hotel deals', 'hotel offers',
      'hotel rooms booking', 'accommodation booking', 'holiday accommodation', 'travel accommodation',
      'stay booking', 'premium hotel booking', 'luxury hotel booking', 'budget hotel booking',
      'resort booking', 'boutique hotel booking', 'homestay booking', 'hotel deals and offers',
      'hotels under 1000', 'hotels under 1500', 'hotels under 2000', 'hotels under 3000',
      'hotels under 5000', 'luxury hotels under 10000', 'budget resorts in Odisha',
      'affordable boutique hotels', 'affordable luxury resorts', 'premium hotels at best prices',
      'best hotel deals in Odisha', 'hotels near beach', 'hotels near temple', 'hotels near airport',
      'hotels near railway station', 'hotels near tourist attractions', 'hotels near shopping areas',
      'hotels near business centres', 'hotels near convention centres', 'resorts near waterfalls',
      'resorts near lakes', 'resorts near wildlife sanctuaries', 'resorts near national parks',
    ],
  },
  {
    group: 'Bhubaneswar Hotels',
    list: [
      'Hotels in Bhubaneswar', 'Best hotels in Bhubaneswar', 'Top hotels in Bhubaneswar',
      'Hotel booking in Bhubaneswar', 'Best hotel booking website Bhubaneswar',
      'Affordable hotels in Bhubaneswar', 'Luxury hotels in Bhubaneswar', 'Budget hotels in Bhubaneswar',
      'Best places to stay in Bhubaneswar', '3 star hotels in Bhubaneswar', '4 star hotels in Bhubaneswar',
      '5 star hotels in Bhubaneswar', 'Best 3 star hotels in Bhubaneswar', 'Best 4 star hotels in Bhubaneswar',
      'Best 5 star hotels in Bhubaneswar', '5 star luxury hotels in Bhubaneswar',
      '7 star hotels in Bhubaneswar', 'How many 5 star hotel in Bhubaneswar',
      '5 star hotels in Bhubaneswar near Airport', 'Bhubaneswar luxury hotel room price',
      '4 star luxury hotels in Bhubaneswar', '3 star hotels with swimming pool Bhubaneswar',
      '5 star hotels with banquet hall Bhubaneswar', 'Hotels near Bhubaneswar railway station',
      'Hotels near Bhubaneswar airport', 'Hotels near KIIT University Bhubaneswar',
      'Hotels in Patia Bhubaneswar', 'Hotels in Jaydev Vihar Bhubaneswar',
      'Hotels near Master Canteen Bhubaneswar', 'Hotels near Infocity Bhubaneswar',
      'Hotels near Lingaraj Temple', 'Hotels near Khandagiri Bhubaneswar',
      'Hotels near AIIMS Bhubaneswar', 'Book hotel rooms online Bhubaneswar',
      'Hotels with best deals in Bhubaneswar', 'Hotels with free breakfast Bhubaneswar',
      'Hotels with swimming pool in Bhubaneswar', 'Hotels with parking in Bhubaneswar',
      'Couple friendly hotels in Bhubaneswar', 'Family hotels in Bhubaneswar',
      'Business hotels in Bhubaneswar', 'Hotels with banquet facilities Bhubaneswar',
      'Boutique hotels in Bhubaneswar', 'Resorts near Bhubaneswar',
    ],
  },
  {
    group: 'Puri, Konark, Chilika & Coastal Odisha',
    list: [
      'hotels in Puri', 'best hotels in Puri', 'best hotel in Puri', 'luxury hotels in Puri', 'boutique hotels in Puri',
      'beach resorts in Puri', 'sea view hotels in Puri', 'hotel in Puri sea facing',
      'hotel in Puri for family', 'hotel in Puri near Mandir', 'hotel in Puri near Jagannath Mandir',
      'low price hotel in Puri Sea Beach', 'budget hotel in Puri', 'hotel in Puri with price',
      'hotel in Puri Swargadwar', 'best hotel in Puri near beach',
      'hotels near Puri beach', 'hotels near Jagannath Temple', 'family hotels in Puri', 'resorts in Puri Odisha',
      'private beach resorts Puri', 'Rath Yatra hotels in Puri', 'Rath Yatra accommodation',
      'hotels in Cuttack', 'best hotels in Cuttack', 'hotels in Sambalpur', 'hotels in Rourkela',
      'best hotels in Goa', 'best hotels in Udaipur', 'best hotels in Jaipur',
      'best hotels in Bengaluru', '5 star hotels in Bengaluru', 'best hotels in Mumbai', 'best hotels in New Delhi',
      'where to stay during Rath Yatra', 'hotels in Konark', 'resorts in Konark',
      'boutique hotels in Konark', 'luxury resorts in Konark', 'hotels near Konark Sun Temple',
      'beach resorts near Konark', 'hotels near Chandrabhaga Beach', 'best places to stay in Konark',
      'hotels near Chilika Lake', 'resorts near Chilika Lake', 'hotels in Satapada',
      'boutique resorts near Chilika', 'lake view resorts in Odisha', 'nature resorts near Chilika',
      'family resorts near Chilika Lake', 'hotels in Daringbadi', 'resorts in Daringbadi',
      'boutique resorts in Daringbadi', 'hill view resorts in Odisha', 'cottages in Daringbadi',
      'nature stays in Daringbadi', 'best places to stay in Daringbadi', 'hotels in Gopalpur',
      'resorts in Gopalpur', 'beach resorts in Gopalpur', 'boutique hotels in Gopalpur',
      'luxury hotels in Gopalpur Odisha', 'sea view hotels in Gopalpur', 'hotels near Gopalpur beach',
      'resorts near Similipal', 'hotels near Similipal National Park', 'nature resorts near Similipal',
      'forest stays in Odisha', 'eco resorts in Mayurbhanj', 'wildlife accommodation Odisha',
    ],
  },
  {
    group: 'Destination Weddings & Events',
    list: [
      'destination wedding venues in Odisha', 'wedding resorts in Odisha', 'beach wedding venues in Puri',
      'luxury wedding resorts in Puri', 'wedding hotels in Bhubaneswar', 'banquet halls in Bhubaneswar',
      'banquet halls in Puri', 'wedding planners in Odisha', 'wedding planners in Bhubaneswar',
      'destination wedding venues in Goa', 'luxury wedding venues in Goa', 'palace wedding venues in Udaipur',
      'wedding resorts in India', 'garden wedding venues in Odisha', 'lakefront wedding venues in Chilika',
      'corporate event hotels in Bhubaneswar', 'conference accommodation in Odisha', 'wedding accommodation blocks',
      'reception venues in Bhubaneswar', 'marriage mandap halls in Puri', 'honeymoon resorts in Odisha',
    ],
  },
  {
    group: 'Odisha Travel Guides & Itineraries',
    list: [
      'best tourist destinations in India', 'best holiday destinations in India',
      'best travel destinations in Odisha', 'popular tourist places in Odisha',
      'best places to visit in Odisha', 'weekend destinations in Odisha',
      'family holiday destinations in Odisha', 'romantic destinations in Odisha',
      'luxury holiday destinations in India', 'hidden tourist places in Odisha',
      'offbeat destinations in Odisha', 'nature destinations in Odisha',
      'beach destinations in India', 'hill station destinations in India',
      'wildlife destinations in India', 'pilgrimage destinations in Odisha',
      'heritage destinations in Odisha', 'Odisha tourist destinations',
      'Odisha vacation packages', 'Odisha travel guide', 'Odisha travel itinerary',
      '3 day Odisha trip itinerary', '5 day Odisha travel itinerary',
      'best time to visit Odisha', 'best time to visit Puri', 'best time to visit Konark',
      'best time to visit Daringbadi', 'Puri travel guide', 'Bhubaneswar travel guide',
      'Konark travel guide', 'Chilika travel guide', 'Daringbadi travel guide',
      'Gopalpur travel guide', 'best beaches in Odisha', 'best places for a weekend trip from Bhubaneswar',
      'Golden Triangle Odisha travel itinerary', 'Puri and Konark travel itinerary',
      'Odisha temple tourism', 'Odisha beach tourism', 'Odisha wildlife tourism', 'Odisha eco tourism',
      'hidden gems of Odisha', 'offbeat places in Odisha', 'luxury travel in Odisha',
    ],
  },
  {
    group: 'Property Types, Amenities & Guest Styles',
    list: [
      'boutique hotels', 'luxury boutique hotels', 'heritage boutique hotels', 'romantic boutique hotels',
      'boutique hotels in India', 'boutique hotels in Odisha', 'boutique resorts in Odisha',
      '5 star hotels', '4 star hotels', '3 star hotels', 'luxury villas', 'private pool villas',
      'eco lodges', 'eco resorts', 'nature resorts', 'forest resorts', 'jungle resorts',
      'mountain resorts', 'beach resorts', 'waterfront resorts', 'lake view resorts',
      'wellness retreats', 'spa resorts', 'corporate retreat properties', 'family friendly resorts',
      'hotels with swimming pool', 'hotels with private pool', 'hotels with rooftop pool',
      'hotels with spa', 'hotels with gym', 'hotels with restaurant', 'hotels with free breakfast',
      'hotels with free parking', 'hotels with WiFi', 'hotels with sea view', 'hotels with banquet hall',
      'hotels with conference hall', 'hotels with private beach', 'hotels with airport transfer',
      'couple friendly hotels', 'hotels for families', 'hotels for solo travellers',
      'hotels for business travellers', 'hotels for wedding guests', 'hotels for groups',
      'pet friendly hotels', 'child friendly hotels', 'accessible hotels', 'women friendly accommodation',
      'summer holiday resorts', 'winter holiday resorts', 'monsoon getaway Odisha',
      'Christmas holiday resorts', 'New Year hotel booking', 'Diwali holiday resorts',
      'Durga Puja holiday stays', 'weekend getaway', 'weekend staycation', 'luxury staycation',
      'romantic getaway', 'corporate getaway', 'last minute hotel booking', 'free cancellation hotels',
      'group hotel booking', 'corporate hotel booking', 'long stay hotel booking', 'pay at hotel booking',
    ],
  },
  {
    group: 'Hospitality Partner & Platform',
    list: [
      'hotel management platform', 'hotel booking management system', 'hotel reservation management system',
      'hotel partner portal', 'hotel owner dashboard', 'hotel room inventory software',
      'hotel commission management', 'hotel partner registration', 'list your hotel online',
      'list your property online', 'register hotel online', 'hotel marketplace', 'hotel business partnership',
    ],
  },
];

const ODISHA_LOCATIONS = [
  'Bhubaneswar', 'Puri', 'Konark', 'Chilika', 'Daringbadi', 'Gopalpur', 'Similipal', 'Satapada', 'Barkul',
  'Cuttack', 'Sambalpur', 'Rourkela', 'Berhampur', 'Baripada', 'Balasore',
  'Chandipur', 'Talasari', 'Pipili', 'Astaranga', 'Taptapani',
  'Koraput', 'Jeypore', 'Rayagada', 'Phulbani', 'Bhitarkanika', 'Paradip',
  'Satkosia', 'Debrigarh', 'Hirakud', 'Chandragiri', 'Lalitgiri', 'Udayagiri',
  'Ratnagiri', 'Dhauli', 'Nandankanan',
];

const INDIA_LOCATIONS = [
  'Goa', 'Baga', 'Anjuna', 'New Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata',
  'Pune', 'Ahmedabad', 'Jaipur', 'Udaipur', 'Jodhpur', 'Jaisalmer', 'Pushkar',
  'Ooty', 'Munnar', 'Cochin', 'Alleppey', 'Varkala', 'Thekkady', 'Pondicherry',
  'Hampi', 'Gokarna', 'Mysore', 'Udupi', 'Chikmagalur', 'Madikeri', 'Sakleshpur',
  'Kodaikanal', 'Madurai', 'Coimbatore', 'Mangalore', 'Kannur', 'Vagamon', 'Trivandrum',
  'Tirupati', 'Tiruvannamalai', 'Vijayawada', 'Varanasi', 'Ayodhya', 'Vrindavan',
  'Agra', 'Lucknow', 'Rishikesh', 'Mussoorie', 'Nainital', 'Lansdowne',
  'Shimla', 'Manali', 'Srinagar', 'Gangtok', 'Darjeeling', 'Lonavala', 'Alibaug',
  'Matheran', 'Ujjain', 'Gurgaon', 'Daman',
];

const ODISHA_TEMPLATES = [
  'hotels in {LOC}',
  'best hotels in {LOC}',
  'top rated hotels in {LOC}',
  'luxury hotels in {LOC}',
  'boutique hotels in {LOC}',
  'budget hotels in {LOC}',
  'affordable hotels in {LOC}',
  'premium resorts in {LOC}',
  'best resorts in {LOC}',
  'luxury resorts in {LOC}',
  'family resorts in {LOC}',
  'family hotels in {LOC}',
  'couple friendly hotels in {LOC}',
  'romantic hotels in {LOC}',
  'honeymoon resorts in {LOC}',
  'heritage hotels in {LOC}',
  'eco resorts in {LOC}',
  'nature resorts in {LOC}',
  'beach resorts in {LOC}',
  'waterfront stays in {LOC}',
  '5 star hotels in {LOC}',
  '4 star hotels in {LOC}',
  '3 star hotels in {LOC}',
  'best 3 star hotels in {LOC}',
  'best 4 star hotels in {LOC}',
  'best 5 star hotels in {LOC}',
  'hotels with swimming pool in {LOC}',
  'hotels with restaurant in {LOC}',
  'hotels with free breakfast in {LOC}',
  'hotels with free parking in {LOC}',
  'hotels with wifi in {LOC}',
  'hotels with banquet hall in {LOC}',
  'hotels with conference hall in {LOC}',
  'hotels with spa in {LOC}',
  'hotels with balcony in {LOC}',
  'hotels with garden in {LOC}',
  'pet friendly hotels in {LOC}',
  'business hotels in {LOC}',
  'corporate hotel booking in {LOC}',
  'group hotel booking in {LOC}',
  'long stay hotels in {LOC}',
  'weekend getaway resorts in {LOC}',
  'summer holiday hotels in {LOC}',
  'winter holiday resorts in {LOC}',
  'monsoon getaway hotels in {LOC}',
  'New Year hotel booking in {LOC}',
  'Diwali holiday hotels in {LOC}',
  'destination wedding venues in {LOC}',
  'wedding resorts in {LOC}',
  'wedding hotels in {LOC}',
  'banquet halls in {LOC}',
  'reception venues in {LOC}',
  'wedding planners in {LOC}',
  'hotels under 1500 in {LOC}',
  'hotels under 2000 in {LOC}',
  'hotels under 3000 in {LOC}',
  'hotels under 5000 in {LOC}',
  'luxury hotels under 10000 in {LOC}',
  'places to stay in {LOC}',
  'where to stay in {LOC}',
  'online hotel booking in {LOC}',
  'hotel deals in {LOC}',
  'resort booking in {LOC}',
  'hotels near railway station in {LOC}',
  'hotels near tourist attractions in {LOC}',
];

const INDIA_TEMPLATES = [
  'hotels in {LOC}',
  'best hotels in {LOC}',
  'top rated hotels in {LOC}',
  'luxury hotels in {LOC}',
  'boutique hotels in {LOC}',
  'budget hotels in {LOC}',
  'affordable luxury hotels in {LOC}',
  'best resorts in {LOC}',
  'luxury resorts in {LOC}',
  'family resorts in {LOC}',
  'family hotels in {LOC}',
  'couple friendly hotels in {LOC}',
  'honeymoon resorts in {LOC}',
  'heritage hotels in {LOC}',
  'eco resorts in {LOC}',
  'nature resorts in {LOC}',
  '5 star hotels in {LOC}',
  '4 star hotels in {LOC}',
  '3 star hotels in {LOC}',
  'hotels with swimming pool in {LOC}',
  'hotels with spa in {LOC}',
  'hotels with free breakfast in {LOC}',
  'hotels with free parking in {LOC}',
  'hotels with restaurant in {LOC}',
  'hotels with banquet hall in {LOC}',
  'hotels with conference hall in {LOC}',
  'business hotels in {LOC}',
  'corporate hotel booking in {LOC}',
  'group hotel booking in {LOC}',
  'weekend getaway resorts in {LOC}',
  'destination wedding venues in {LOC}',
  'wedding resorts in {LOC}',
  'banquet halls in {LOC}',
  'reception venues in {LOC}',
  'wedding planners in {LOC}',
  'hotels under 2000 in {LOC}',
  'hotels under 3000 in {LOC}',
  'hotels under 5000 in {LOC}',
  'luxury hotels under 10000 in {LOC}',
  'places to stay in {LOC}',
  'where to stay in {LOC}',
  'online hotel booking in {LOC}',
  'hotel deals in {LOC}',
  'resort booking in {LOC}',
  'hotels near airport in {LOC}',
  'hotels near railway station in {LOC}',
  'summer holiday hotels in {LOC}',
  'winter holiday resorts in {LOC}',
  'New Year hotel booking in {LOC}',
  'long stay hotels in {LOC}',
  'pet friendly hotels in {LOC}',
  'wellness retreats in {LOC}',
  'private pool villas in {LOC}',
];

let cachedPages: SeoLandingPage[] | null = null;
let cachedMap: Map<string, SeoLandingPage> | null = null;

export function getAllSeoPages(): SeoLandingPage[] {
  if (cachedPages) return cachedPages;

  const seen = new Set<string>();
  const pages: SeoLandingPage[] = [];
  const map = new Map<string, SeoLandingPage>();

  const pushPage = (keyword: string, group: string, locHint?: string) => {
    const slug = slugify(keyword);
    if (!slug || seen.has(slug)) return;
    seen.add(slug);

    const kLower = keyword.toLowerCase();
    const cityFilter = locHint
      ? locHint
      : kLower.includes('bhubaneswar') || kLower.includes('patia') || kLower.includes('jaydev') || kLower.includes('kiit')
        ? 'Bhubaneswar'
        : kLower.includes('puri') || kLower.includes('jagannath') || kLower.includes('rath yatra')
          ? 'Puri'
          : kLower.includes('chilika')
            ? 'Chilika'
            : kLower.includes('konark')
              ? 'Konark'
              : undefined;

    const starRating = kLower.includes('5 star') ? 5 : kLower.includes('4 star') ? 4 : kLower.includes('3 star') ? 3 : undefined;
    const hotelCategory = kLower.includes('beach resort')
      ? 'BEACH_RESORT'
      : kLower.includes('heritage')
        ? 'HERITAGE_HOTEL'
        : kLower.includes('boutique')
          ? 'BOUTIQUE_HOTEL'
          : kLower.includes('business') || kLower.includes('corporate')
            ? 'BUSINESS_HOTEL'
            : kLower.includes('luxury hotel')
              ? 'LUXURY_HOTEL'
              : kLower.includes('family')
                ? 'FAMILY_HOTEL'
                : kLower.includes('budget')
                  ? 'BUDGET_HOTEL'
                  : undefined;
    const weddingOnly = kLower.includes('wedding') || kLower.includes('banquet') || kLower.includes('mandap') || kLower.includes('reception');

    const pretty = titleCase(keyword);
    const pageObj: SeoLandingPage = {
      slug,
      keyword,
      title: `${pretty} | Verified Booking & Quotations — Hotel Travel Mitra`,
      description: `Discover ${keyword} with Hotel Travel Mitra. Submit a free enquiry for live availability checks, negotiated direct tariffs, room blocks, and verified written confirmation.`,
      categoryGroup: group,
      cityFilter,
      hotelCategory,
      starRating,
      weddingOnly,
      heroImage: pickHeroImage(keyword),
      intro: `Explore verified options for ${keyword}. Hotel Travel Mitra operates a transparent enquiry-led reservation model — our hospitality desk checks real-time room and venue availability directly with each property before sharing your tailored quotation.`,
    };
    pages.push(pageObj);
    map.set(slug, pageObj);
  };

  for (const bucket of CORE_KEYWORDS) {
    for (const kw of bucket.list) {
      pushPage(kw, bucket.group);
    }
  }

  for (const bucket of WEDDING_EVENTS_SEO_BUCKETS) {
    for (const kw of bucket.list) {
      pushPage(kw, bucket.group);
    }
  }

  for (const loc of ODISHA_LOCATIONS) {
    for (const tpl of ODISHA_TEMPLATES) {
      pushPage(tpl.replace('{LOC}', loc), `Odisha Destinations — ${loc}`, loc);
    }
  }

  for (const loc of INDIA_LOCATIONS) {
    for (const tpl of INDIA_TEMPLATES) {
      pushPage(tpl.replace('{LOC}', loc), `India Destinations — ${loc}`, loc);
    }
  }

  const ALTERNATIVE_AND_PAN_INDIA_KEYWORDS = [
    'Hotel Travel Mitra',
    'Travel Mitra hotels',
    'Travels Mitra booking',
    'Hotel Travel Mitra Odisha',
    'Hotel Travel Mitra destination weddings',
    'hotels in India',
    'best hotel booking website in India',
    'book luxury hotels online India',
    '5 star resorts in India',
    'beachfront resorts in India',
    'heritage palace hotels in India',
    'all inclusive destination wedding packages in India',
    'NRI destination wedding venues in India',
    'corporate offsite resorts and MICE venues in India',
    'couple friendly luxury boutique hotels in India',
    'family vacation resorts near beach in India',
    'last minute hotel deals and offers in India',
    'banquet halls with price per plate in India',
    'multi day destination wedding resorts with room blocks',
    'best honeymoon resorts and private pool villas in India',
    'hotels near me',
    'online room booking',
    'best hotel deals today',
    'cheap hotels in Bhubaneswar',
    'best couple friendly hotels in Puri',
    'budget resorts in Puri near sea beach',
    '5 star hotels near Bhubaneswar airport',
    'marriage mandap in Bhubaneswar',
    'conference hall booking in Bhubaneswar',
    'honeymoon resorts in Odisha',
    'weekend getaway resorts near Bhubaneswar',
    'family resorts in Chilika',
    'luxury hotels in Goa',
    'resorts in Udaipur for wedding',
    'banquet halls near me',
    'Hotel Travel Mitra contact number',
  ];

  for (const kw of ALTERNATIVE_AND_PAN_INDIA_KEYWORDS) {
    pushPage(kw, 'Pan-India & Alternative Search Guides', 'India');
  }

  cachedPages = pages;
  cachedMap = map;
  return pages;
}

export function getSeoPageBySlug(slug: string): SeoLandingPage | undefined {
  if (!cachedMap) getAllSeoPages();
  return cachedMap?.get(slug);
}

export function getRelatedSeoPages(page: SeoLandingPage, limit = 12): SeoLandingPage[] {
  const all = getAllSeoPages();
  const sameGroup = all.filter((p) => p.slug !== page.slug && p.categoryGroup === page.categoryGroup);
  const others = all.filter((p) => p.slug !== page.slug && p.categoryGroup !== page.categoryGroup);
  return [...sameGroup.slice(0, 6), ...others.slice(0, Math.max(0, limit - Math.min(6, sameGroup.length)))].slice(0, limit);
}
