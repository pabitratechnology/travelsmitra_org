/**
 * Development-only seed script for Travel Mitra.
 * Creates roles, sample Odisha & India destinations, sample approved properties,
 * wedding venues, planners, banquets, vendors, and a sample Super Admin account.
 * DO NOT run in production with default credentials.
 */
import { PrismaClient } from '@prisma/client';
import {
  RoleName,
  PropertyCategory,
  RoomCategory,
  ApprovalStatus,
  WeddingStyle,
  VendorCategory,
  VenueSpaceType,
} from '../src/common/constants/enums';
import * as bcrypt from 'bcryptjs';
import * as fs from 'fs';
import * as path from 'path';

// Load backend/.env when run via ts-node (Prisma CLI loads it automatically, ts-node does not)
const envPath = path.resolve(__dirname, '../.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Travel Mitra development database...');

  // 1. Seed Roles
  const roleNames = Object.values(RoleName);
  const roles: Record<string, string> = {};
  for (const name of roleNames) {
    const r = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} access role` },
    });
    roles[name] = r.id;
  }

  // 2. Seed sample Super Admin (development only — change password immediately)
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@2026!';
  const adminHash = await bcrypt.hash(adminPassword, 12);
  await prisma.user.upsert({
    where: { email: 'admin@travelmitra.in' },
    update: {},
    create: {
      email: 'admin@travelmitra.in',
      fullName: 'Travel Mitra Super Admin',
      phone: '+91-674-0000000',
      passwordHash: adminHash,
      isEmailVerified: true,
      roleId: roles[RoleName.SUPER_ADMIN],
    },
  });

  // 3. Seed Destinations (Odisha focus + pan-India expansion)
  const destinationData = [
    { name: 'Puri', slug: 'puri', state: 'Odisha', tagline: 'Sacred shores & beachfront luxury', description: 'Coastal sanctuary on the Bay of Bengal famed for Jagannath Temple, Golden Beach resorts, and serene seaside weddings.', isFeatured: true, isWeddingHub: true, displayOrder: 1 },
    { name: 'Bhubaneswar', slug: 'bhubaneswar', state: 'Odisha', tagline: 'The Temple City & business capital', description: 'Heritage temples paired with contemporary luxury hotels, grand banquet lawns, and corporate hospitality.', isFeatured: true, isWeddingHub: true, displayOrder: 2 },
    { name: 'Konark', slug: 'konark', state: 'Odisha', tagline: 'Sun Temple heritage & marine retreats', description: 'Architectural wonder beside secluded coastal resorts and quiet eco-retreats along the Marine Drive.', isFeatured: true, isWeddingHub: true, displayOrder: 3 },
    { name: 'Chilika', slug: 'chilika', state: 'Odisha', tagline: 'Asia’s largest coastal lagoon', description: 'Lakefront sanctuaries ideal for intimate celebrations, birding escapes, and tranquil family getaways.', isFeatured: true, isWeddingHub: true, displayOrder: 4 },
    { name: 'Gopalpur', slug: 'gopalpur', state: 'Odisha', tagline: 'Vintage coastal charm', description: 'Relaxed Bay of Bengal beach town featuring colonial-inspired resorts and scenic cliffside event spaces.', isFeatured: true, isWeddingHub: false, displayOrder: 5 },
    { name: 'Goa', slug: 'goa', state: 'Goa', tagline: 'Sunlit beaches & destination weddings', description: 'India’s premier coastal wedding hub with private beachfront resorts and curated celebration venues.', isFeatured: true, isWeddingHub: true, displayOrder: 6 },
    { name: 'Udaipur', slug: 'udaipur', state: 'Rajasthan', tagline: 'Royal lakes & palace weddings', description: 'Regal lakefront palaces, heritage havelis, and curated destination wedding experiences.', isFeatured: false, isWeddingHub: true, displayOrder: 7 },
  ];

  const destMap: Record<string, string> = {};
  for (const d of destinationData) {
    const rec = await prisma.destination.upsert({
      where: { slug: d.slug },
      update: {},
      create: d,
    });
    destMap[d.slug] = rec.id;
  }

  // 4. Sample Demo Properties (clearly identified for development)
  const sampleHotels = [
    {
      name: 'Kalinga Bay Coastal Retreat',
      slug: 'kalinga-bay-coastal-retreat-puri',
      destinationId: destMap['puri'],
      tagline: 'Demo Listing — Private beachfront luxury in Puri',
      description: 'Illustrative development listing showcasing a beachfront resort experience in Puri with spacious suites, manicured wedding lawns, and Bay of Bengal views. Replace with verified partner inventory before launch.',
      category: PropertyCategory.BEACH_RESORT,
      starRating: 5,
      address: 'New Marine Drive Road, Swargadwar Sector',
      city: 'Puri',
      state: 'Odisha',
      pinCode: '752001',
      startingPrice: 9500,
      hasWeddingFacilities: true,
      hasBanquetFacilities: true,
      isFeatured: true,
      approvalStatus: ApprovalStatus.APPROVED,
      nearbyAttractions: JSON.stringify(['Jagannath Temple (4 km)', 'Golden Beach (0.5 km)', 'Konark Sun Temple (35 km)']),
      facilities: ['Private Beach Access', 'Infinity Pool', 'Grand Wedding Lawn', 'Spa & Wellness', 'Multi-Cuisine Dining', 'Valet Parking'],
    },
    {
      name: 'Ekamra Heritage Grand',
      slug: 'ekamra-heritage-grand-bhubaneswar',
      destinationId: destMap['bhubaneswar'],
      tagline: 'Demo Listing — Contemporary luxury & banquet hub',
      description: 'Illustrative development listing for a five-star business and celebration hotel in Bhubaneswar with pillarless banquet halls and executive suites.',
      category: PropertyCategory.LUXURY_HOTEL,
      starRating: 5,
      address: 'Jaydev Vihar Boulevard',
      city: 'Bhubaneswar',
      state: 'Odisha',
      pinCode: '751013',
      startingPrice: 7800,
      hasWeddingFacilities: true,
      hasBanquetFacilities: true,
      isFeatured: true,
      approvalStatus: ApprovalStatus.APPROVED,
      nearbyAttractions: JSON.stringify(['Lingaraj Temple (7 km)', 'Nandankanan Zoo (12 km)', 'Udayagiri & Khandagiri Caves (6 km)']),
      facilities: ['Pillarless Ballroom', 'Executive Lounge', 'Rooftop Pool', 'Airport Transfer', 'Fitness Centre', 'Fine Dining'],
    },
    {
      name: 'Lagoon Mist Sanctuary',
      slug: 'lagoon-mist-sanctuary-chilika',
      destinationId: destMap['chilika'],
      tagline: 'Demo Listing — Tranquil lakefront cottages & escapes',
      description: 'Illustrative development listing highlighting serene lagoon-facing cottages and intimate outdoor wedding spaces near Chilika Lake.',
      category: PropertyCategory.LUXURY_RESORT,
      starRating: 4,
      address: 'Barkul Lagoon Road',
      city: 'Chilika',
      state: 'Odisha',
      pinCode: '752030',
      startingPrice: 6400,
      hasWeddingFacilities: true,
      hasBanquetFacilities: false,
      isFeatured: true,
      approvalStatus: ApprovalStatus.APPROVED,
      nearbyAttractions: JSON.stringify(['Chilika Lake Boating Jetty (1 km)', 'Kalijai Temple (9 km)', 'Nalabana Bird Sanctuary (18 km)']),
      facilities: ['Lakefront Lawn', 'Private Jetty', 'Swimming Pool', 'Nature Walks', 'Family Villas'],
    },
  ];

  for (const h of sampleHotels) {
    const { facilities, ...hotelFields } = h;
    const hotel = await prisma.hotel.upsert({
      where: { slug: h.slug },
      update: {},
      create: {
        ...hotelFields,
        facilities: { create: facilities.map((name) => ({ name })) },
        roomTypes: {
          create: [
            {
              name: 'Deluxe Sanctuary Room',
              category: RoomCategory.DELUXE,
              description: 'Spacious king room with refined regional accents and serene views.',
              maxAdults: 2,
              maxChildren: 1,
              bedConfiguration: '1 King Bed',
              sizeSqFt: 420,
              amenities: JSON.stringify(['Wi-Fi', 'Breakfast Included', 'Rainfall Shower', 'Tea/Coffee Maker']),
              weekdayPrice: Number(h.startingPrice),
              weekendPrice: Number(h.startingPrice) + 1800,
              extraGuestCharge: 1800,
              totalInventory: 12,
            },
            {
              name: 'Executive Verandah Suite',
              category: RoomCategory.SUITE,
              description: 'Generous living area with private sit-out terrace ideal for families and wedding VIPs.',
              maxAdults: 3,
              maxChildren: 2,
              bedConfiguration: '1 King Bed + Sofa Lounge',
              sizeSqFt: 680,
              amenities: JSON.stringify(['Private Balcony', 'Butler Service', 'Bathtub', 'Mini Bar', 'Wi-Fi']),
              weekdayPrice: Number(h.startingPrice) + 5200,
              weekendPrice: Number(h.startingPrice) + 7000,
              extraGuestCharge: 2400,
              totalInventory: 6,
            },
          ],
        },
      },
    });

    if (h.slug.includes('puri')) {
      await prisma.weddingVenue.upsert({
        where: { slug: 'kalinga-bay-beachfront-lawn' },
        update: {},
        create: {
          destinationId: destMap['puri'],
          hotelId: hotel.id,
          name: 'Kalinga Bay Beachfront Lawn',
          slug: 'kalinga-bay-beachfront-lawn',
          style: WeddingStyle.BEACH,
          description: 'Expansive oceanfront wedding lawn curated for sunset pheras, sangeet nights, and coastal receptions.',
          location: 'Marine Drive, Puri',
          city: 'Puri',
          state: 'Odisha',
          guestCapacityMin: 120,
          guestCapacityMax: 650,
          roomCount: 85,
          startingPackagePrice: 2800000,
          highlights: JSON.stringify(['Sunset Beach Mandap', '85 Guest Rooms', 'In-House Catering', 'Outdoor Poolside Cocktail']),
          isFeatured: true,
        },
      });
    }
  }

  // 5. Sample Banquet
  await prisma.banquet.upsert({
    where: { slug: 'konark-grand-ballroom-bhubaneswar' },
    update: {},
    create: {
      name: 'Konark Grand Ballroom',
      slug: 'konark-grand-ballroom-bhubaneswar',
      spaceType: VenueSpaceType.BANQUET_HALL,
      city: 'Bhubaneswar',
      state: 'Odisha',
      description: 'Pillarless luxury banquet venue suited for grand receptions, corporate summits, and milestone galas.',
      seatingCapacity: 450,
      floatingCapacity: 800,
      areaSqFt: 11500,
      startingPrice: 350000,
      eventTypes: JSON.stringify(['Wedding Reception', 'Corporate Summit', 'Engagement', 'Anniversary']),
      facilities: JSON.stringify(['AV & Stage Rigging', 'Bridal Suite', 'Pre-Function Foyer', 'Valet Parking']),
      isFeatured: true,
    },
  });

  // 6. Sample Wedding Planner & Vendor
  await prisma.weddingPlanner.upsert({
    where: { slug: 'utkal-atelier-weddings' },
    update: {},
    create: {
      name: 'Utkal Atelier Weddings',
      slug: 'utkal-atelier-weddings',
      tagline: 'Demo Profile — Bespoke coastal & heritage wedding curation',
      bio: 'Illustrative planner profile demonstrating end-to-end wedding design, guest hospitality, and vendor orchestration across Odisha and Goa.',
      baseCity: 'Bhubaneswar',
      serviceAreas: JSON.stringify(['Puri', 'Bhubaneswar', 'Konark', 'Chilika', 'Goa']),
      yearsExperience: 9,
      startingFeeInr: 450000,
      isFeatured: true,
    },
  });

  await prisma.vendor.upsert({
    where: { slug: 'kalinga-floral-craft' },
    update: {},
    create: {
      businessName: 'Kalinga Floral & Decor Craft',
      slug: 'kalinga-floral-craft',
      category: VendorCategory.DECORATOR,
      description: 'Demo vendor profile specializing in contemporary mandap styling, botanical installations, and coastal lighting.',
      baseCity: 'Puri',
      state: 'Odisha',
      serviceLocations: JSON.stringify(['Puri', 'Bhubaneswar', 'Konark']),
      startingPrice: 250000,
      approvalStatus: ApprovalStatus.APPROVED,
      isFeatured: true,
    },
  });

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
