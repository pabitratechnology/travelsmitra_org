export type RoleName =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'OPERATIONS_MANAGER'
  | 'SALES_EXECUTIVE'
  | 'HOTEL_PARTNER'
  | 'WEDDING_VENDOR'
  | 'CUSTOMER';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string | null;
  role: RoleName;
  isEmailVerified: boolean;
  hotelPartner?: {
    id: string;
    businessName: string;
    approvalStatus: string;
  } | null;
}

export interface Destination {
  id: string;
  name: string;
  slug: string;
  state: string;
  tagline?: string | null;
  description: string;
  heroImageUrl?: string | null;
  isFeatured: boolean;
  isWeddingHub: boolean;
  _count?: { hotels: number; weddingVenues: number };
}

export interface HotelFacility {
  id: string;
  name: string;
  category: string;
}

export interface RoomTypeSummary {
  id: string;
  name: string;
  category: string;
  description: string;
  maxAdults: number;
  maxChildren: number;
  bedConfiguration: string;
  sizeSqFt?: number | null;
  amenities: string[];
  weekdayPrice: number | string;
  weekendPrice: number | string;
  extraGuestCharge: number | string;
  totalInventory: number;
}

export interface HotelSummary {
  id: string;
  name: string;
  displayName?: string | null;
  slug: string;
  tagline?: string | null;
  description: string;
  highlights?: string[];
  category: string;
  ownershipType?: string | null;
  establishedYear?: number | null;
  totalFloors?: number | null;
  totalRooms?: number | null;
  totalCapacity?: number | null;
  starRating: number;
  verifiedRating?: number | string | null;
  ratingSource?: string | null;
  address: string;
  city: string;
  state: string;
  startingPrice?: number | string | null;
  gstRate?: number | null;
  checkInTime: string;
  checkOutTime: string;
  earlyCheckInPolicy?: string | null;
  lateCheckOutPolicy?: string | null;
  childPolicy?: string | null;
  petPolicy?: string | null;
  smokingPolicy?: string | null;
  idRequirement?: string | null;
  noShowPolicy?: string | null;
  advancePaymentPolicy?: string | null;
  policies?: string | null;
  cancellationPolicy?: string | null;
  nearbyAttractions: string[];
  videoUrls?: string[];
  virtualTourUrl?: string | null;
  hasWeddingFacilities: boolean;
  hasBanquetFacilities: boolean;
  isFeatured: boolean;
  destination?: { name: string; slug: string; state?: string };
  images?: { id: string; url: string; altText?: string | null; isCover?: boolean }[];
  facilities?: HotelFacility[];
  roomTypes?: RoomTypeSummary[];
  _count?: { roomTypes: number; reviews: number; enquiries?: number; bookings?: number };
}

export interface WeddingVenueSummary {
  id: string;
  name: string;
  slug: string;
  style: string;
  description: string;
  location: string;
  city: string;
  state: string;
  guestCapacityMin: number;
  guestCapacityMax: number;
  roomCount?: number | null;
  startingPackagePrice?: number | string | null;
  highlights: string[];
  destination?: { name: string; slug: string; state?: string };
}

export interface BanquetSummary {
  id: string;
  name: string;
  slug: string;
  spaceType: string;
  city: string;
  state: string;
  description: string;
  seatingCapacity: number;
  floatingCapacity: number;
  areaSqFt?: number | null;
  startingPrice?: number | string | null;
  eventTypes: string[];
  facilities: string[];
}

export interface VendorSummary {
  id: string;
  businessName: string;
  slug: string;
  category: string;
  description: string;
  baseCity: string;
  state: string;
  serviceLocations: string[];
  startingPrice?: number | string | null;
}

export interface PlannerSummary {
  id: string;
  name: string;
  slug: string;
  tagline?: string | null;
  bio: string;
  baseCity: string;
  serviceAreas: string[];
  yearsExperience: number;
  startingFeeInr?: number | string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
