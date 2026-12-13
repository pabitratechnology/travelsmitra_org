import { BookingStatus } from '../../common/constants/enums';

export interface BookingFinancialInput {
  nightlyRate: number;
  nights: number;
  roomsCount: number;
  extraGuestCharges?: number;
  discountAmount?: number;
  taxRatePercent: number;
  commissionRatePercent: number;
  advancePaid?: number;
}

export interface BookingFinancialResult {
  roomSubtotal: number;
  extraGuestCharges: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  totalAmount: number;
  commissionRate: number;
  commissionAmount: number;
  hotelPayableAmount: number;
  advancePaid: number;
  balanceAmount: number;
}

const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

/**
 * Pure backend financial calculation for Travel Mitra bookings.
 * Never accept frontend-computed totals — always compute server-side.
 */
export function calculateBookingFinancials(input: BookingFinancialInput): BookingFinancialResult {
  if (input.nightlyRate < 0 || input.nights <= 0 || input.roomsCount <= 0) {
    throw new Error('Nightly rate must be non-negative, and nights/rooms must be positive.');
  }

  const roomSubtotal = round2(input.nightlyRate * input.nights * input.roomsCount);
  const extraGuestCharges = round2(Math.max(0, input.extraGuestCharges ?? 0));
  const discountAmount = round2(Math.min(roomSubtotal + extraGuestCharges, Math.max(0, input.discountAmount ?? 0)));
  const taxableAmount = round2(Math.max(0, roomSubtotal + extraGuestCharges - discountAmount));
  const taxAmount = round2((taxableAmount * Math.max(0, input.taxRatePercent)) / 100);
  const totalAmount = round2(taxableAmount + taxAmount);

  // Commission is calculated on taxable net booking value (excluding GST)
  const commissionRate = round2(Math.max(0, Math.min(100, input.commissionRatePercent)));
  const commissionAmount = round2((taxableAmount * commissionRate) / 100);
  const hotelPayableAmount = round2(totalAmount - commissionAmount);

  const advancePaid = round2(Math.max(0, input.advancePaid ?? 0));
  const balanceAmount = round2(Math.max(0, totalAmount - advancePaid));

  return {
    roomSubtotal,
    extraGuestCharges,
    discountAmount,
    taxableAmount,
    taxAmount,
    totalAmount,
    commissionRate,
    commissionAmount,
    hotelPayableAmount,
    advancePaid,
    balanceAmount,
  };
}

export const ALLOWED_BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.ENQUIRY_RECEIVED]: [
    BookingStatus.UNDER_REVIEW,
    BookingStatus.AVAILABILITY_CHECKING,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.UNDER_REVIEW]: [
    BookingStatus.AVAILABILITY_CHECKING,
    BookingStatus.QUOTATION_PREPARED,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.AVAILABILITY_CHECKING]: [
    BookingStatus.QUOTATION_PREPARED,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.QUOTATION_PREPARED]: [
    BookingStatus.AWAITING_CUSTOMER_APPROVAL,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.AWAITING_CUSTOMER_APPROVAL]: [
    BookingStatus.AWAITING_PAYMENT,
    BookingStatus.QUOTATION_PREPARED,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.AWAITING_PAYMENT]: [
    BookingStatus.CONFIRMED,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.CONFIRMED]: [
    BookingStatus.CHECKED_IN,
    BookingStatus.CANCELLATION_REQUESTED,
    BookingStatus.CANCELLED,
  ],
  [BookingStatus.CHECKED_IN]: [
    BookingStatus.COMPLETED,
    BookingStatus.CANCELLATION_REQUESTED,
  ],
  [BookingStatus.COMPLETED]: [],
  [BookingStatus.CANCELLATION_REQUESTED]: [
    BookingStatus.CANCELLED,
    BookingStatus.CONFIRMED,
  ],
  [BookingStatus.CANCELLED]: [BookingStatus.REFUNDED],
  [BookingStatus.REFUNDED]: [],
};

export function isValidBookingTransition(from: BookingStatus, to: BookingStatus): boolean {
  if (from === to) return true;
  return ALLOWED_BOOKING_TRANSITIONS[from]?.includes(to) ?? false;
}
