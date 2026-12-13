import { BookingStatus } from '../../common/constants/enums';
import {
  calculateBookingFinancials,
  isValidBookingTransition,
} from './booking-calculator.util';

describe('calculateBookingFinancials', () => {
  it('computes subtotal, GST, platform commission, hotel payable, and balance accurately', () => {
    const result = calculateBookingFinancials({
      nightlyRate: 10000,
      nights: 3,
      roomsCount: 2,
      extraGuestCharges: 2000,
      discountAmount: 2000,
      taxRatePercent: 12,
      commissionRatePercent: 10,
      advancePaid: 15000,
    });

    expect(result.roomSubtotal).toBe(60000);
    expect(result.taxableAmount).toBe(60000);
    expect(result.taxAmount).toBe(7200);
    expect(result.totalAmount).toBe(67200);
    expect(result.commissionAmount).toBe(6000);
    expect(result.hotelPayableAmount).toBe(61200);
    expect(result.balanceAmount).toBe(52200);
  });

  it('caps discount so taxable amount never goes negative', () => {
    const result = calculateBookingFinancials({
      nightlyRate: 5000,
      nights: 1,
      roomsCount: 1,
      discountAmount: 99999,
      taxRatePercent: 12,
      commissionRatePercent: 12,
    });

    expect(result.taxableAmount).toBe(0);
    expect(result.totalAmount).toBe(0);
    expect(result.commissionAmount).toBe(0);
  });

  it('rejects non-positive nights or room counts', () => {
    expect(() =>
      calculateBookingFinancials({
        nightlyRate: 5000,
        nights: 0,
        roomsCount: 1,
        taxRatePercent: 12,
        commissionRatePercent: 12,
      }),
    ).toThrow();
  });
});

describe('isValidBookingTransition', () => {
  it('allows valid manual-confirmation progression', () => {
    expect(isValidBookingTransition(BookingStatus.ENQUIRY_RECEIVED, BookingStatus.AVAILABILITY_CHECKING)).toBe(true);
    expect(isValidBookingTransition(BookingStatus.AVAILABILITY_CHECKING, BookingStatus.QUOTATION_PREPARED)).toBe(true);
    expect(isValidBookingTransition(BookingStatus.AWAITING_PAYMENT, BookingStatus.CONFIRMED)).toBe(true);
  });

  it('blocks skipping directly from enquiry to confirmed without payment/approval', () => {
    expect(isValidBookingTransition(BookingStatus.ENQUIRY_RECEIVED, BookingStatus.CONFIRMED)).toBe(false);
    expect(isValidBookingTransition(BookingStatus.COMPLETED, BookingStatus.CANCELLED)).toBe(false);
  });
});
