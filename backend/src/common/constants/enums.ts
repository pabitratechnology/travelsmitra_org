// Shared domain enum constants for SQLite compatibility (Prisma 5 SQLite does not support enum blocks)

export const RoleName = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  OPERATIONS_MANAGER: 'OPERATIONS_MANAGER',
  SALES_EXECUTIVE: 'SALES_EXECUTIVE',
  HOTEL_PARTNER: 'HOTEL_PARTNER',
  WEDDING_VENDOR: 'WEDDING_VENDOR',
  CUSTOMER: 'CUSTOMER',
} as const;
export type RoleName = (typeof RoleName)[keyof typeof RoleName];

export const ApprovalStatus = {
  DRAFT: 'DRAFT',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SUSPENDED: 'SUSPENDED',
} as const;
export type ApprovalStatus = (typeof ApprovalStatus)[keyof typeof ApprovalStatus];

export const PropertyCategory = {
  LUXURY_HOTEL: 'LUXURY_HOTEL',
  LUXURY_RESORT: 'LUXURY_RESORT',
  BOUTIQUE_HOTEL: 'BOUTIQUE_HOTEL',
  HERITAGE_HOTEL: 'HERITAGE_HOTEL',
  BEACH_RESORT: 'BEACH_RESORT',
  FAMILY_HOTEL: 'FAMILY_HOTEL',
  BUDGET_HOTEL: 'BUDGET_HOTEL',
  BUSINESS_HOTEL: 'BUSINESS_HOTEL',
  WEDDING_RESORT: 'WEDDING_RESORT',
} as const;
export type PropertyCategory = (typeof PropertyCategory)[keyof typeof PropertyCategory];

export const RoomCategory = {
  DELUXE: 'DELUXE',
  PREMIUM: 'PREMIUM',
  EXECUTIVE: 'EXECUTIVE',
  SUITE: 'SUITE',
  PRESIDENTIAL_SUITE: 'PRESIDENTIAL_SUITE',
  VILLA: 'VILLA',
  COTTAGE: 'COTTAGE',
} as const;
export type RoomCategory = (typeof RoomCategory)[keyof typeof RoomCategory];

export const EnquiryType = {
  HOTEL: 'HOTEL',
  WEDDING: 'WEDDING',
  BANQUET: 'BANQUET',
  VENDOR: 'VENDOR',
  CORPORATE: 'CORPORATE',
  GROUP: 'GROUP',
  USER_SUPPORT: 'USER_SUPPORT',
  PARTNER_SUPPORT: 'PARTNER_SUPPORT',
} as const;
export type EnquiryType = (typeof EnquiryType)[keyof typeof EnquiryType];

export const LeadStatus = {
  NEW: 'NEW',
  CONTACTED: 'CONTACTED',
  FOLLOW_UP_REQUIRED: 'FOLLOW_UP_REQUIRED',
  AVAILABILITY_CHECKING: 'AVAILABILITY_CHECKING',
  QUOTATION_SENT: 'QUOTATION_SENT',
  NEGOTIATION: 'NEGOTIATION',
  BOOKING_CONFIRMED: 'BOOKING_CONFIRMED',
  LOST: 'LOST',
} as const;
export type LeadStatus = (typeof LeadStatus)[keyof typeof LeadStatus];

export const BookingStatus = {
  ENQUIRY_RECEIVED: 'ENQUIRY_RECEIVED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  AVAILABILITY_CHECKING: 'AVAILABILITY_CHECKING',
  QUOTATION_PREPARED: 'QUOTATION_PREPARED',
  AWAITING_CUSTOMER_APPROVAL: 'AWAITING_CUSTOMER_APPROVAL',
  AWAITING_PAYMENT: 'AWAITING_PAYMENT',
  CONFIRMED: 'CONFIRMED',
  CHECKED_IN: 'CHECKED_IN',
  COMPLETED: 'COMPLETED',
  CANCELLATION_REQUESTED: 'CANCELLATION_REQUESTED',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
} as const;
export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

export const PaymentStatus = {
  PENDING: 'PENDING',
  PARTIALLY_PAID: 'PARTIALLY_PAID',
  PAID: 'PAID',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;
export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const SettlementStatus = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  SETTLED: 'SETTLED',
  ON_HOLD: 'ON_HOLD',
} as const;
export type SettlementStatus = (typeof SettlementStatus)[keyof typeof SettlementStatus];

export const WeddingStyle = {
  BEACH: 'BEACH',
  PALACE: 'PALACE',
  GARDEN: 'GARDEN',
  HERITAGE: 'HERITAGE',
  RESORT: 'RESORT',
  LAKEFRONT: 'LAKEFRONT',
  DESTINATION: 'DESTINATION',
} as const;
export type WeddingStyle = (typeof WeddingStyle)[keyof typeof WeddingStyle];

export const VendorCategory = {
  WEDDING_PLANNER: 'WEDDING_PLANNER',
  DECORATOR: 'DECORATOR',
  CATERER: 'CATERER',
  PHOTOGRAPHER: 'PHOTOGRAPHER',
  VIDEOGRAPHER: 'VIDEOGRAPHER',
  MAKEUP_ARTIST: 'MAKEUP_ARTIST',
  EVENT_COORDINATOR: 'EVENT_COORDINATOR',
  ENTERTAINMENT: 'ENTERTAINMENT',
} as const;
export type VendorCategory = (typeof VendorCategory)[keyof typeof VendorCategory];

export const VenueSpaceType = {
  INDOOR: 'INDOOR',
  OUTDOOR: 'OUTDOOR',
  POOL_SIDE: 'POOL_SIDE',
  LAWN: 'LAWN',
  BANQUET_HALL: 'BANQUET_HALL',
  ROOFTOP: 'ROOFTOP',
  BEACHFRONT: 'BEACHFRONT',
} as const;
export type VenueSpaceType = (typeof VenueSpaceType)[keyof typeof VenueSpaceType];

export const OTPPurpose = {
  EMAIL_VERIFICATION: 'EMAIL_VERIFICATION',
  PASSWORD_RESET: 'PASSWORD_RESET',
  LOGIN_2FA: 'LOGIN_2FA',
} as const;
export type OTPPurpose = (typeof OTPPurpose)[keyof typeof OTPPurpose];
