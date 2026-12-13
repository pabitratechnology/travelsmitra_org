import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '../../common/constants/enums';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PartnersService {
  constructor(private readonly prisma: PrismaService) {}

  private requirePartnerId(partnerId?: string | null): string {
    if (!partnerId) {
      throw new ForbiddenException('No hotel partner profile linked to this account.');
    }
    return partnerId;
  }

  async getDashboard(partnerId?: string | null) {
    const pid = this.requirePartnerId(partnerId);
    const partner = await this.prisma.hotelPartner.findUnique({
      where: { id: pid },
      select: {
        id: true,
        businessName: true,
        businessType: true,
        businessEmail: true,
        mobileNumber: true,
        businessAddress: true,
        city: true,
        state: true,
        pinCode: true,
        country: true,
        gstNumber: true,
        panNumber: true,
        website: true,
        commissionRate: true,
        approvalStatus: true,
        approvalNotes: true,
        approvedAt: true,
        declaredTerms: true,
        createdAt: true,
        user: {
          select: {
            fullName: true,
            email: true,
            phone: true,
            avatarUrl: true,
            isEmailVerified: true,
            createdAt: true,
          },
        },
      },
    });

    const hotels = await this.prisma.hotel.findMany({
      where: { partnerId: pid, deletedAt: null },
      select: { id: true },
    });
    const hotelIds = hotels.map((h) => h.id);

    const [roomTypesCount, enquiriesCount, confirmedBookingsCount, pendingEnquiriesCount, revenueAgg] =
      await Promise.all([
        this.prisma.roomType.count({ where: { hotelId: { in: hotelIds }, isActive: true } }),
        this.prisma.enquiry.count({ where: { hotelId: { in: hotelIds } } }),
        this.prisma.booking.count({
          where: { hotelId: { in: hotelIds }, status: { in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN, BookingStatus.COMPLETED] } },
        }),
        this.prisma.enquiry.count({
          where: { hotelId: { in: hotelIds }, leadStatus: 'NEW' },
        }),
        this.prisma.booking.aggregate({
          where: { hotelId: { in: hotelIds }, status: { in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN, BookingStatus.COMPLETED] } },
          _sum: { hotelPayableAmount: true },
        }),
      ]);

    return {
      success: true,
      data: {
        partner,
        totalHotels: hotelIds.length,
        totalRooms: roomTypesCount,
        totalEnquiries: enquiriesCount,
        confirmedBookings: confirmedBookingsCount,
        pendingEnquiries: pendingEnquiriesCount,
        totalPayableRevenue: Number(revenueAgg._sum.hotelPayableAmount ?? 0),
      },
    };
  }

  async getMyHotels(partnerId?: string | null) {
    const pid = this.requirePartnerId(partnerId);
    const hotels = await this.prisma.hotel.findMany({
      where: { partnerId: pid, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        destination: { select: { name: true, state: true } },
        images: { take: 1, orderBy: { isCover: 'desc' } },
        _count: { select: { roomTypes: true, enquiries: true, bookings: true } },
      },
    });
    return { success: true, data: hotels };
  }

  async getMyEnquiries(partnerId?: string | null) {
    const pid = this.requirePartnerId(partnerId);
    const enquiries = await this.prisma.enquiry.findMany({
      where: { hotel: { partnerId: pid } },
      orderBy: { createdAt: 'desc' },
      include: { hotel: { select: { name: true, city: true } } },
    });
    return { success: true, data: enquiries };
  }

  async updateProfile(
    partnerId: string | null | undefined,
    body: {
      businessName?: string;
      businessType?: string;
      mobileNumber?: string;
      businessAddress?: string;
      city?: string;
      state?: string;
      pinCode?: string;
      country?: string;
      gstNumber?: string;
      panNumber?: string;
      website?: string;
    },
  ) {
    const pid = this.requirePartnerId(partnerId);
    const updated = await this.prisma.hotelPartner.update({
      where: { id: pid },
      data: {
        ...(body.businessName?.trim() ? { businessName: body.businessName.trim() } : {}),
        ...(body.businessType?.trim() ? { businessType: body.businessType.trim() } : {}),
        ...(body.mobileNumber?.trim() ? { mobileNumber: body.mobileNumber.trim() } : {}),
        ...(body.businessAddress?.trim() ? { businessAddress: body.businessAddress.trim() } : {}),
        ...(body.city?.trim() ? { city: body.city.trim() } : {}),
        ...(body.state?.trim() ? { state: body.state.trim() } : {}),
        ...(body.pinCode?.trim() ? { pinCode: body.pinCode.trim() } : {}),
        ...(body.country?.trim() ? { country: body.country.trim() } : {}),
        ...(body.gstNumber !== undefined ? { gstNumber: body.gstNumber.trim() || null } : {}),
        ...(body.panNumber !== undefined ? { panNumber: body.panNumber.trim() || null } : {}),
        ...(body.website !== undefined ? { website: body.website.trim() || null } : {}),
      },
    });
    return {
      success: true,
      message: 'Business profile updated successfully.',
      data: updated,
    };
  }

  async respondToBooking(
    bookingId: string,
    partnerId: string | null | undefined,
    action: 'ACCEPT' | 'REJECT',
    remarks?: string,
  ) {
    const pid = this.requirePartnerId(partnerId);
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { hotel: { select: { partnerId: true } } },
    });
    if (!booking) throw new NotFoundException('Booking not found.');
    if (booking.hotel.partnerId !== pid) {
      throw new ForbiddenException('You can only respond to bookings for your own properties.');
    }

    const updated = await this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        partnerRemarks: remarks || (action === 'ACCEPT' ? 'Availability confirmed by partner.' : 'Sold out for selected dates.'),
      },
    });

    return { success: true, data: updated };
  }
}
