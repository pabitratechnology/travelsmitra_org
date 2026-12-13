import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BookingStatus, LeadStatus } from '../../common/constants/enums';
import { PrismaService } from '../../database/prisma.service';
import { generateReferenceCode } from '../../common/utils/reference-code.util';
import { AuthenticatedUser } from '../../decorators/current-user.decorator';
import { calculateBookingFinancials, isValidBookingTransition } from './booking-calculator.util';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async createBooking(dto: CreateBookingDto, actor: AuthenticatedUser) {
    const checkIn = new Date(dto.checkInDate);
    const checkOut = new Date(dto.checkOutDate);
    const diffMs = checkOut.getTime() - checkIn.getTime();
    const nights = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (nights <= 0) {
      throw new BadRequestException('Check-out date must be after check-in date.');
    }

    const roomType = await this.prisma.roomType.findUnique({
      where: { id: dto.roomTypeId },
      include: {
        hotel: {
          include: { partner: { select: { commissionRate: true } } },
        },
      },
    });

    if (!roomType || roomType.hotelId !== dto.hotelId) {
      throw new NotFoundException('Selected room type does not belong to this hotel.');
    }

    const nightlyRate =
      dto.negotiatedNightlyRate !== undefined
        ? dto.negotiatedNightlyRate
        : Number(roomType.weekdayPrice);

    const commissionRate =
      roomType.hotel.partner?.commissionRate !== undefined
        ? Number(roomType.hotel.partner.commissionRate)
        : this.config.get<number>('defaults.commissionRate') ?? 12;

    const taxRate = this.config.get<number>('defaults.gstRate') ?? 12;

    const financials = calculateBookingFinancials({
      nightlyRate,
      nights,
      roomsCount: dto.roomsCount,
      extraGuestCharges: dto.extraGuestCharges,
      discountAmount: dto.discountAmount,
      taxRatePercent: taxRate,
      commissionRatePercent: commissionRate,
    });

    const bookingCode = generateReferenceCode('TM-BKG');

    const booking = await this.prisma.$transaction(async (tx) => {
      const created = await tx.booking.create({
        data: {
          bookingCode,
          enquiryId: dto.enquiryId || null,
          customerId: dto.customerId,
          hotelId: dto.hotelId,
          roomTypeId: dto.roomTypeId,
          status: BookingStatus.QUOTATION_PREPARED,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          nights,
          roomsCount: dto.roomsCount,
          adults: dto.adults,
          children: dto.children ?? 0,
          roomSubtotal: financials.roomSubtotal,
          extraGuestCharges: financials.extraGuestCharges,
          taxAmount: financials.taxAmount,
          discountAmount: financials.discountAmount,
          totalAmount: financials.totalAmount,
          commissionRate: financials.commissionRate,
          commissionAmount: financials.commissionAmount,
          hotelPayableAmount: financials.hotelPayableAmount,
          advancePaid: financials.advancePaid,
          balanceAmount: financials.balanceAmount,
          specialRequests: dto.specialRequests,
        },
      });

      await tx.commission.create({
        data: {
          bookingId: created.id,
          grossAmount: financials.totalAmount,
          commissionRate: financials.commissionRate,
          commissionAmount: financials.commissionAmount,
          hotelPayable: financials.hotelPayableAmount,
        },
      });

      if (dto.enquiryId) {
        await tx.enquiry.update({
          where: { id: dto.enquiryId },
          data: { leadStatus: LeadStatus.QUOTATION_SENT },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: 'BOOKING_CREATED',
          entity: 'Booking',
          entityId: created.id,
          metadata: JSON.stringify({ bookingCode, totalAmount: financials.totalAmount }),
        },
      });

      return created;
    });

    return { success: true, data: booking };
  }

  async updateStatus(id: string, dto: UpdateBookingStatusDto, actor: AuthenticatedUser) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found.');

    if (!isValidBookingTransition(booking.status as BookingStatus, dto.status)) {
      throw new BadRequestException(
        `Invalid booking status transition from ${booking.status} to ${dto.status}.`,
      );
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const b = await tx.booking.update({
        where: { id },
        data: {
          status: dto.status,
          ...(dto.status === BookingStatus.CONFIRMED ? { confirmedAt: new Date() } : {}),
          ...(dto.status === BookingStatus.CANCELLED
            ? { cancelledAt: new Date(), cancellationReason: dto.remarks }
            : {}),
          ...(dto.remarks ? { partnerRemarks: dto.remarks } : {}),
        },
      });

      if (dto.status === BookingStatus.CONFIRMED && booking.enquiryId) {
        await tx.enquiry.update({
          where: { id: booking.enquiryId },
          data: { leadStatus: LeadStatus.BOOKING_CONFIRMED },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: 'BOOKING_STATUS_UPDATED',
          entity: 'Booking',
          entityId: id,
          metadata: JSON.stringify({ from: booking.status, to: dto.status, remarks: dto.remarks }),
        },
      });

      return b;
    });

    return { success: true, data: updated };
  }

  async listAll(status?: BookingStatus) {
    const items = await this.prisma.booking.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: 'desc' },
      include: {
        hotel: { select: { name: true, city: true } },
        roomType: { select: { name: true, category: true } },
        customer: { select: { user: { select: { fullName: true, email: true, phone: true } } } },
        commission: true,
      },
    });
    return { success: true, data: items };
  }

  async getMyBookings(customerId: string | null | undefined) {
    if (!customerId) return { success: true, data: [] };
    const items = await this.prisma.booking.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
      include: {
        hotel: { select: { name: true, city: true, slug: true } },
        roomType: { select: { name: true } },
        payments: true,
      },
    });
    return { success: true, data: items };
  }
}
