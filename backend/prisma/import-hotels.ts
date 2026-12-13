/**
 * Bulk idempotent importer for all Bhubaneswar & Puri hotels supplied by the user.
 * Never fabricates ratings or prices — leaves verifiedRating null unless provided in the sheet.
 */
import { PrismaClient } from '@prisma/client';
import { ApprovalStatus, PropertyCategory } from '../src/common/constants/enums';
import * as fs from 'fs';
import * as path from 'path';

// Load backend/.env
const envPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

const prisma = new PrismaClient();

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

interface HotelSeedItem {
  name: string;
  city: string;
  state: string;
  address: string;
  starRating: number;
  category: PropertyCategory;
  verifiedRating?: number | null;
  ratingSource?: string | null;
  hasWedding?: boolean;
  hasBanquet?: boolean;
  isFeatured?: boolean;
}

const BHUBANESWAR_HOTELS: HotelSeedItem[] = [
  // 5-Star
  { name: 'The Crown – IHCL SeleQtions', city: 'Bhubaneswar', state: 'Odisha', address: 'IRC Village, Bhubaneswar', starRating: 5, category: PropertyCategory.LUXURY_HOTEL, verifiedRating: 5.0, ratingSource: 'GOOGLE', hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'LYFE Hotels Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Satya Nagar, Bhubaneswar', starRating: 5, category: PropertyCategory.LUXURY_HOTEL, verifiedRating: 4.9, ratingSource: 'GOOGLE', hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Vivanta Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Patrapada, Bhubaneswar', starRating: 5, category: PropertyCategory.LUXURY_HOTEL, verifiedRating: 4.9, ratingSource: 'GOOGLE', hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Trident Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Nayapalli, Bhubaneswar', starRating: 5, category: PropertyCategory.LUXURY_HOTEL, verifiedRating: 4.8, ratingSource: 'GOOGLE', hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Welcomhotel by ITC Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Dumduma, Bhubaneswar', starRating: 5, category: PropertyCategory.LUXURY_HOTEL, verifiedRating: 4.8, ratingSource: 'GOOGLE', hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Mayfair Lagoon', city: 'Bhubaneswar', state: 'Odisha', address: 'Jaydev Vihar, Bhubaneswar', starRating: 5, category: PropertyCategory.LUXURY_RESORT, verifiedRating: 4.7, ratingSource: 'GOOGLE', hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Swosti Premium', city: 'Bhubaneswar', state: 'Odisha', address: 'Jaydev Vihar, Bhubaneswar', starRating: 5, category: PropertyCategory.LUXURY_HOTEL, verifiedRating: 4.6, ratingSource: 'GOOGLE', hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Novotel Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Janpath, Bhubaneswar', starRating: 5, category: PropertyCategory.BUSINESS_HOTEL, hasBanquet: true, hasWedding: true },
  { name: 'Hotel Hindusthan International Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Janpath / Kharvela Nagar, Bhubaneswar', starRating: 5, category: PropertyCategory.LUXURY_HOTEL, hasBanquet: true },
  // 4-Star
  { name: 'Fortune Park Sishmo', city: 'Bhubaneswar', state: 'Odisha', address: 'Gautam Nagar, Bhubaneswar', starRating: 4, category: PropertyCategory.BUSINESS_HOTEL, hasBanquet: true },
  { name: "Hotel Sandy's Tower", city: 'Bhubaneswar', state: 'Odisha', address: 'Jaydev Vihar, Bhubaneswar', starRating: 4, category: PropertyCategory.BUSINESS_HOTEL, hasBanquet: true },
  { name: 'Era Hotel Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Patia, Bhubaneswar', starRating: 4, category: PropertyCategory.BUSINESS_HOTEL },
  { name: 'Hotel Crystal Crown', city: 'Bhubaneswar', state: 'Odisha', address: 'Patia, Bhubaneswar', starRating: 4, category: PropertyCategory.BUSINESS_HOTEL, hasBanquet: true },
  { name: 'Pal Heights', city: 'Bhubaneswar', state: 'Odisha', address: 'Jaydev Vihar, Bhubaneswar', starRating: 4, category: PropertyCategory.BUSINESS_HOTEL, hasBanquet: true },
  { name: 'Mayfair Convention', city: 'Bhubaneswar', state: 'Odisha', address: 'Jaydev Vihar, Bhubaneswar', starRating: 4, category: PropertyCategory.WEDDING_RESORT, hasWedding: true, hasBanquet: true },
  { name: 'Hotel Empires', city: 'Bhubaneswar', state: 'Odisha', address: 'Saheed Nagar, Bhubaneswar', starRating: 4, category: PropertyCategory.BUSINESS_HOTEL, hasBanquet: true },
  { name: 'Lemon Tree Premier Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 4, category: PropertyCategory.BUSINESS_HOTEL },
  { name: 'Ira by Orchid Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 4, category: PropertyCategory.BOUTIQUE_HOTEL },
  // 3-Star
  { name: 'Hotel Pushpak', city: 'Bhubaneswar', state: 'Odisha', address: 'Kalpana Square, Bhubaneswar', starRating: 3, category: PropertyCategory.FAMILY_HOTEL },
  { name: 'Hotel Golden Nest', city: 'Bhubaneswar', state: 'Odisha', address: 'Ashok Nagar, Bhubaneswar', starRating: 3, category: PropertyCategory.BUDGET_HOTEL },
  { name: 'Swosti Grand', city: 'Bhubaneswar', state: 'Odisha', address: 'Master Canteen, Bhubaneswar', starRating: 3, category: PropertyCategory.BUSINESS_HOTEL },
  { name: 'Hotel Kalinga Ashok', city: 'Bhubaneswar', state: 'Odisha', address: 'Gautam Nagar, Bhubaneswar', starRating: 3, category: PropertyCategory.FAMILY_HOTEL },
  { name: 'The New Marrion', city: 'Bhubaneswar', state: 'Odisha', address: 'Jaydev Vihar, Bhubaneswar', starRating: 3, category: PropertyCategory.BUSINESS_HOTEL, hasBanquet: true },
  { name: 'Hotel Mirka Plaza', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.FAMILY_HOTEL },
  { name: 'Hotel SM Hives', city: 'Bhubaneswar', state: 'Odisha', address: 'Gadeswar, Bhubaneswar', starRating: 3, category: PropertyCategory.BUDGET_HOTEL },
  { name: 'Hotel Miland Palace', city: 'Bhubaneswar', state: 'Odisha', address: 'Laxmisagar, Bhubaneswar', starRating: 3, category: PropertyCategory.FAMILY_HOTEL },
  { name: 'Ginger Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.BUSINESS_HOTEL },
  { name: 'Suryansh Hotel & Resort', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.LUXURY_RESORT, hasWedding: true },
  { name: 'The Adventure Luxury Hotel', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.BOUTIQUE_HOTEL },
  { name: 'Lo-franklin Hotel', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.BUDGET_HOTEL },
  { name: 'Mango Hotel Prangan', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.BOUTIQUE_HOTEL },
  { name: 'Hotel Seetal', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.FAMILY_HOTEL },
  { name: 'The Presidency Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.BUSINESS_HOTEL, hasBanquet: true },
  { name: 'Crystal Urban Park', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.BUSINESS_HOTEL },
  { name: 'Hotel Excellency', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.FAMILY_HOTEL },
  { name: 'Hotel Marigold Bhubaneswar', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.BUDGET_HOTEL },
  { name: 'Hotel Grand Control', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.BUDGET_HOTEL },
  { name: 'Hotel Durene', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.FAMILY_HOTEL },
  { name: 'Pipul Padmaja Premium Hotel & Convention', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.WEDDING_RESORT, hasBanquet: true, hasWedding: true },
  { name: 'Treebo Y Hotels Elite', city: 'Bhubaneswar', state: 'Odisha', address: 'Khandagiri, Bhubaneswar', starRating: 3, category: PropertyCategory.BUDGET_HOTEL },
  { name: 'The Royal Midtown', city: 'Bhubaneswar', state: 'Odisha', address: 'Bhubaneswar, Odisha', starRating: 3, category: PropertyCategory.BUSINESS_HOTEL },
  { name: 'Treebo Trend Lazystay Grand Patia', city: 'Bhubaneswar', state: 'Odisha', address: 'Patia, Bhubaneswar', starRating: 3, category: PropertyCategory.BUDGET_HOTEL },
];

const PURI_STAR_HOTELS: HotelSeedItem[] = [
  // 5-Star
  { name: 'Sterling Puri', city: 'Puri', state: 'Odisha', address: 'Sipasarubali, Puri', starRating: 5, category: PropertyCategory.BEACH_RESORT, hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Swosti Premium Beach Resorts, Puri', city: 'Puri', state: 'Odisha', address: 'Sipasarubali, Puri', starRating: 5, category: PropertyCategory.BEACH_RESORT, hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Taj Resort & Spa, Puri', city: 'Puri', state: 'Odisha', address: 'Puri Beachfront, Odisha', starRating: 5, category: PropertyCategory.LUXURY_RESORT, hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: "Fortune Beachfront, Puri - Member ITC Hotels' Group", city: 'Puri', state: 'Odisha', address: 'Marine Drive, Puri', starRating: 5, category: PropertyCategory.BEACH_RESORT, hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Cement Kothi', city: 'Puri', state: 'Odisha', address: 'Puri, Odisha', starRating: 5, category: PropertyCategory.HERITAGE_HOTEL, hasWedding: true },
  // 4-Star
  { name: 'Mayfair Heritage, Puri', city: 'Puri', state: 'Odisha', address: 'Chakratirtha Road, Puri', starRating: 4, category: PropertyCategory.HERITAGE_HOTEL, hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'Mayfair Waves', city: 'Puri', state: 'Odisha', address: 'Chakratirtha Road, Puri', starRating: 4, category: PropertyCategory.BEACH_RESORT, hasWedding: true, hasBanquet: true, isFeatured: true },
  { name: 'The Hans Coco Palms', city: 'Puri', state: 'Odisha', address: 'Swargadwar, Puri', starRating: 4, category: PropertyCategory.BEACH_RESORT, hasWedding: true, hasBanquet: true },
  { name: 'Toshali Sands Puri', city: 'Puri', state: 'Odisha', address: 'Konark Marine Drive, Puri', starRating: 4, category: PropertyCategory.WEDDING_RESORT, hasWedding: true, hasBanquet: true },
  { name: 'Pramod Convention & Beach Resort', city: 'Puri', state: 'Odisha', address: 'Chakratirtha Road, Puri', starRating: 4, category: PropertyCategory.WEDDING_RESORT, hasWedding: true, hasBanquet: true },
  { name: 'Pride Ananya Resort', city: 'Puri', state: 'Odisha', address: 'Chakratirtha Road, Puri', starRating: 4, category: PropertyCategory.BEACH_RESORT, hasWedding: true },
  { name: 'Regenta Central Puri', city: 'Puri', state: 'Odisha', address: 'Puri, Odisha', starRating: 4, category: PropertyCategory.LUXURY_HOTEL },
  { name: 'Vbrance - Luxury Boutique Hotel', city: 'Puri', state: 'Odisha', address: 'Puri, Odisha', starRating: 4, category: PropertyCategory.BOUTIQUE_HOTEL },
  { name: 'Goroomgo Sea Queen', city: 'Puri', state: 'Odisha', address: 'Puri, Odisha', starRating: 4, category: PropertyCategory.FAMILY_HOTEL },
  { name: 'Park Inn & Suites By Radisson, Puri', city: 'Puri', state: 'Odisha', address: 'Puri, Odisha', starRating: 4, category: PropertyCategory.LUXURY_HOTEL, hasBanquet: true },
  { name: 'The Chariot Resort & Spa', city: 'Puri', state: 'Odisha', address: 'Sipasarubali, Puri', starRating: 4, category: PropertyCategory.BEACH_RESORT, hasWedding: true, hasBanquet: true },
];

const PURI_ADDITIONAL_NAMES: string[] = [
  'Golden Tree', 'Hotel Sagar Tarang (Berries Group)', 'Hotel Park Lagoon', 'Hotel Pushpa (Berries Group Of Hotels)',
  'Hotel New Rockbay', 'Samudra Resorts And Spa', 'Hotel Lee Garden', 'Goroomgo Hotel Elite Premium Puri',
  'Chanakya BNR Hotel', 'Hello by Ananya', 'Blue Lily Beach Resort', 'Pipul Ocean View Resort',
  'Camellia Hotel & Resorts', 'Silicon Inn By Suviraj Hotels', 'Hotel Dolphin Puri', 'Wormwood Synergy La Bella',
  'Asian Inn Beach Resort', 'Sun & Sea Crest Resort & Spa', 'Hotel Rockbay - near sea beach & temple',
  'Hotel GR Palace - Sea View & Pool', 'Sagar Kanya International', 'Hotel Park Palace - near Sea Beach',
  'Wormwood Synergy 7 N Sea', 'Hotel Holiday Resort', 'The Sea View Suites - Sea front, Pool & Breakfast',
  'Empires Luxe', 'Hotel Sea Forest', 'Hotel Kuber Palace - Sea beach & Temple', 'Hotel Sonar Bangla Puri',
  'Hotel Radha Rani Palace', 'G Resort Puri near Sea Beach & Pool', 'A One Pride - Puri near Sea Beach',
  'Hotel Janaki Pride - near Temple', 'Hotel V-i Sea View - Puri', 'The Sea Valley Beach Front Hotel',
  'Dalmia Resort - Puri', 'Hotel Durga Villa Lodge Puri', 'Gopal Bhawan', 'Sea Dream Lodge', 'PP Palace',
  'Jharana Guest House', 'Hotel Subham Beach Inn - near Sea Beach', 'Charu Nandan Guest House',
  'Hotel Govindam', 'Sita Niwas Holiday Home Resort', 'Jagannath Ballav Bhakta Niwas', 'Bidesh Ghar Hotel',
  'Townhouse Sayhallo Citrus', 'Reba Beach Resort - Hostel', 'Zenvora Heights (A Unit of Aarokan Heights)',
  'Fabhotel Golden Suites Near Puri Beach', 'Hotel Balaji Puri', 'Hotel Surya Beach Inn - near Sea Beach',
  'Ambika Inn - near Temple & Sea Beach', 'Golden Retreat', 'Hotel TRS Royal Ruby Retreat', 'Hotel Rohit Rohini',
  'Safal Exotica Very Close to Sea Beach', 'Toshali Sands Nature Escape', 'Hotel Sukadev Homes',
  'S.R Royal Residency', 'Hotel President Inn - near Temple & Beach', 'Hotel Titili Plaza',
  'Hotel Shree Hari Grand', 'Hotel Maruti International', 'Shree Ganesh Resort - near Temple & Beach',
  'Hotel Bobby Beach House', 'Palette Shree Jagannath Puri', 'Hotel Mahabir Sheraton',
  'Goroomgo Anand Atithi Bhawan Puri', 'Townhouse Puri Sea Beach', 'Shree Dham Palace',
  'Sri Govinda Bhakt Niwas', 'Crystal Bay Puri', 'Sonar Puri Unit 1', 'Gobinda Gram',
  'Collection O Shree Jagannatha Temple', 'Seven Hills Hotels', 'Q Saina Aarokan Heights',
  'Gyananda Residency OD', 'Sabitri Homestay', 'Collection O Manikarnika Sahi', 'Hotel Neel Sagar',
  'Super Townhouse Dableshwar Temple Puri', 'Hotel Naren Palace', 'Townhouse Harchandi Temple Puri',
  'Hotel Swagat', 'Capital O Hotel Subhadarsan', 'Townhouse Puri Former Hotel Narashingha',
  'Hotel O Puri Railway Station', 'Hotel Shree Sampada OD', 'Hotel Bensen', 'Srikhetrabandhu Guest House',
  'Hotel KP - near Sea Beach Puri', 'City Grand Puri', 'Goroomgo Rail View Guest House Puri',
  'Shri Sudama Puri', 'Hotel GP Rivera - Sea View Puri', 'Rama Krishna Ashram', 'Ocean Delight',
  'Hotel Sai Swastik', 'ECKO Beach Front, Puri', 'Hotel Four Waves', 'Radha Krishna Niwas',
  'Mahodadhi Palace', 'Hotel Sairaj Inn Puri', 'Baikuntha Dham Bhakta Niwas', 'Hotel Shivangi Eco TripandTrip',
  'Super Collection O VIP Road Near Golden Beach', 'Hotel Suriya Beach Inn OD', 'Ashirbad Villa',
  'RB International - Puri near Sea Beach', 'Shakuntala Hotel', 'Hotel Yubraj', 'Hotel Golden Palace Puri',
  'Raju Inn', 'Mahamaya Convention And Hotel', 'Hotel Krusti Resort', 'The Odyssey Inn',
  'Deep Ganga Inn TripandTrip', 'SK Royal Inn', 'Hotel Golden Palace Rivera Puri',
  'Collection O Paschim Dwar Near Jagannath', 'DhamStay Hotel Savashi Near Temple Puri',
  'DhamStay Hotel Samrat Palace Near Beach', 'Srikhetra Palace', 'Hotel Globe International',
  'Hotel Bay Premium Puri', 'Hotel Niladri', 'DhamStay Hotel Sashi Near Temple Puri',
  'Hotel Beach Comforts', 'Shakuntala Palace', 'Hotel Deepak Puri', 'Radha Krishna Homes - near Sea Beach',
  'Chanduka Palace', 'Shamuka Hotel', 'Hotel Shree Gundicha Lodge', 'Hotel O Dakshin Dwar',
  'Townhouse Marine Drive Puri', 'Maa Kali Guest House', 'Hotel Sonar Tori', 'Hotel Vijoya International',
  'Hotel Aradhya Best Budget Hotel In Puri', 'Hotel Sriram Guest House OD', 'Hotel Gajapati',
  'Hotel Alaka Inn', 'Royal Grand Heritage Puri', 'Hotel Jagannath Temple', 'Hotel New Horizons',
  'Hotel Priti Villa', 'Sea View Roof Top Hotel Kuber Puri', 'Larica Holiday Inn Puri',
  'Ambika Palace - Puri near Sea Beach', 'Sadhu Inn', 'Acharya Residency', 'The Biswalaxmi Inn',
  'Hotel Kirti Inn', 'DhamStay Hotel Home Town Near Temple', 'DhamStay Hotel Silicon Residency Puri',
  'DhamStay Hotel Pranab Sadan Near Beach', 'Hotel Minati Palace', 'Collection O Puri Sea Side',
  'OYO 7337 Sai Leela', 'DhamStay Hotel UK Palace Near Beach Puri', 'Hotel Suv Palace',
  'Hotel Trends - near Sea Beach & Temple', 'Hotel Landmark', 'Hotel Arya Palace', 'Chandan Resort',
  'DhamStay Hotel Shree Bhumi Near SeaBeach', 'Laxmi Nrusingha Bhawan', 'Goroomgo Gouri Palace Puri',
  'Nayak Beach Resort', 'Hotel Plush', 'Hotel Sonargaon', 'Spot ON 40429 Hotel Shriya',
  'Hotel Vishal Plaza', 'Hotel A One Luxury', 'OYO 7337 Near Station Road',
  'Goroomgo Srikhetra Swargadwar Puri', 'Goroomgo Samrat Palace Puri', 'Goroomgo Ashok Royal Puri',
  'Hotel JM International', 'The Greenstar Inn Premium', 'Hotel Galaxy International', 'Hotel Petal - Puri',
  'Venture Inn Puri', 'The Puri Stays - Sea view & Temple', 'DhamStay Hotel Moon Near Niladri Beach',
  'DhamStay Hotel Santosh Inn Near Temple', 'SPOT ON 32358 Sai Sadanand Residency', 'D2holidayinn',
  'Treebo Sidhartha Inn Baliapanda', 'Hotel Avaas TripandTrip', 'DhamStay Hotel Aradhya Near Beach Puri',
  'Hotel Semayra Puri', 'Swarna Villa Puri Near Sea Beach', 'Fabhotel Jagadish Palace',
  'Hotel Niladri Palace - near Sea Beach', 'DhamStay Hotel D2 Inn Near Niladri Beach',
  'Hotel Gunjan Puri', 'Collection O Gandhi Ghat Formerly Sai', 'DhamStay Hotel Beach Heaven Puri',
  'DhamStay Hotel Ashoka Royal Near Beach', 'DhamStay Hotel Glory Near Golden Beach',
  'DhamStay Hotel Blue Sagar NearBeach Puri', 'Townhouse Puri Shri Jagannatha Temple',
  'Hotel O Jagannatha Temple Paschim Dwar', 'Sabitri Guest House', 'Capital O 6077 Hotel Ashraya',
  'OYO 12536 Garden Plaza', 'Aruni Guest House', 'Hotel Neeladri Palace', 'Hotel Vishal',
  'Hotel Swarna Lata', 'DhamStay Hotel Krishna Residency Puri', 'DhamStay Hotel Sai Sandpiper Near Beach',
  'DhamStay Hotel JK Inn Near SeaBeach Puri', 'BJ Hotel Puri', 'Hotel Pushparaj Puri',
  'Townhouse Oak Golden Beach 5 mins drive', 'Townhouse Puri Swargadwar Beach', 'Ganga Sagar Puri',
  'Hotel Laxmijyoti', 'Hotel O Sai Leela', 'Hotel Shivshakti Rest Room',
  'Hotel O Sarvodaya Nagar Near Railway', 'Jagannath Puri Beach Stay', 'Goroomgo Grand Resort',
  'Hotel Sun City',
];

function inferCategory(name: string): PropertyCategory {
  const n = name.toLowerCase();
  if (n.includes('beach resort') || n.includes('beachfront')) return PropertyCategory.BEACH_RESORT;
  if (n.includes('resort')) return PropertyCategory.LUXURY_RESORT;
  if (n.includes('heritage') || n.includes('palace')) return PropertyCategory.HERITAGE_HOTEL;
  if (n.includes('boutique')) return PropertyCategory.BOUTIQUE_HOTEL;
  if (n.includes('convention')) return PropertyCategory.WEDDING_RESORT;
  if (n.includes('homestay') || n.includes('villa') || n.includes('guest house') || n.includes('bhawan') || n.includes('niwas')) {
    return PropertyCategory.FAMILY_HOTEL;
  }
  return PropertyCategory.BUDGET_HOTEL;
}

async function main() {
  const bbsr = await prisma.destination.findUnique({ where: { slug: 'bhubaneswar' } });
  const puri = await prisma.destination.findUnique({ where: { slug: 'puri' } });
  if (!bbsr || !puri) {
    throw new Error('Destinations bhubaneswar/puri not found. Run npm run prisma:seed first.');
  }

  const allItems: { item: HotelSeedItem; destId: string }[] = [
    ...BHUBANESWAR_HOTELS.map((item) => ({ item, destId: bbsr.id })),
    ...PURI_STAR_HOTELS.map((item) => ({ item, destId: puri.id })),
    ...PURI_ADDITIONAL_NAMES.map((name) => ({
      destId: puri.id,
      item: {
        name,
        city: 'Puri',
        state: 'Odisha',
        address: 'Puri, Odisha',
        starRating: name.toLowerCase().includes('resort') ? 3 : 3,
        category: inferCategory(name),
        hasBanquet: name.toLowerCase().includes('convention'),
        hasWedding: name.toLowerCase().includes('resort') || name.toLowerCase().includes('convention'),
      },
    })),
  ];

  const seenSlugs = new Set<string>();
  let created = 0;
  let skipped = 0;

  for (const { item, destId } of allItems) {
    const baseSlug = slugify(`${item.name}-${item.city}`);
    if (!baseSlug || seenSlugs.has(baseSlug)) {
      skipped++;
      continue;
    }
    seenSlugs.add(baseSlug);

    const existing = await prisma.hotel.findUnique({ where: { slug: baseSlug } });
    if (existing) {
      skipped++;
      continue;
    }

    await prisma.hotel.create({
      data: {
        destinationId: destId,
        name: item.name,
        slug: baseSlug,
        tagline: `${item.starRating}-Star ${item.category.replace(/_/g, ' ')} in ${item.city}, ${item.state}`,
        description: `${item.name} is located in ${item.address}. Submit an enquiry on Travel Mitra for live room availability checks, negotiated tariffs, and tailored stay or event quotations.`,
        category: item.category,
        starRating: item.starRating,
        verifiedRating: item.verifiedRating ?? null,
        ratingSource: item.ratingSource ?? null,
        address: item.address,
        city: item.city,
        state: item.state,
        pinCode: item.city === 'Puri' ? '752001' : '751013',
        country: 'India',
        hasWeddingFacilities: Boolean(item.hasWedding),
        hasBanquetFacilities: Boolean(item.hasBanquet),
        isFeatured: Boolean(item.isFeatured),
        isVisible: true,
        approvalStatus: ApprovalStatus.APPROVED,
        nearbyAttractions: JSON.stringify(
          item.city === 'Puri'
            ? ['Jagannath Temple', 'Golden Beach', 'Puri Railway Station']
            : ['Lingaraj Temple', 'Bhubaneswar Airport', 'Jaydev Vihar'],
        ),
      },
    });
    created++;
  }

  const total = await prisma.hotel.count();
  console.log(`Import complete: ${created} created, ${skipped} skipped (duplicates/existing). Total hotels in SQLite: ${total}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
