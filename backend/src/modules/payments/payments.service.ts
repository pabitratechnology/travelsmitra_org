import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BookingStatus, PaymentStatus } from '../../common/constants/enums';
import { createHmac, timingSafeEqual } from 'crypto';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  verifyRazorpaySignature(orderId: string, paymentId: string, signature: string): boolean {
    const secret = this.config.get<string>('razorpay.keySecret');
    if (!secret) {
      throw new BadRequestException('Payment gateway secret is not configured on the server.');
    }
    const expected = createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(signature, 'utf8');
    return a.length === b.length && timingSafeEqual(a, b);
  }

  async recordVerifiedPayment(params: {
    bookingId: string;
    gatewayOrderId: string;
    gatewayPaymentId: string;
    gatewaySignature: string;
    amount: number;
    paymentMethod?: string;
  }) {
    const isValid = this.verifyRazorpaySignature(
      params.gatewayOrderId,
      params.gatewayPaymentId,
      params.gatewaySignature,
    );
    if (!isValid) {
      throw new BadRequestException('Payment signature verification failed.');
    }

    const booking = await this.prisma.booking.findUnique({ where: { id: params.bookingId } });
    if (!booking) throw new NotFoundException('Booking not found.');

    const updatedAdvance = Number(booking.advancePaid) + params.amount;
    const total = Number(booking.totalAmount);
    const balance = Math.max(0, total - updatedAdvance);
    const paymentStatus = balance === 0 ? PaymentStatus.PAID : PaymentStatus.PARTIALLY_PAID;

    const result = await this.prisma.$transaction(async (tx) => {
      const payment = await tx.bookingPayment.create({
        data: {
          bookingId: params.bookingId,
          gateway: 'RAZORPAY',
          gatewayOrderId: params.gatewayOrderId,
          gatewayPaymentId: params.gatewayPaymentId,
          gatewaySignature: params.gatewaySignature,
          amount: params.amount,
          status: PaymentStatus.PAID,
          paymentMethod: params.paymentMethod || 'ONLINE',
          verifiedAt: new Date(),
        },
      });

      const updatedBooking = await tx.booking.update({
        where: { id: params.bookingId },
        data: {
          advancePaid: updatedAdvance,
          balanceAmount: balance,
          paymentStatus,
          status: BookingStatus.CONFIRMED,
          confirmedAt: booking.confirmedAt ?? new Date(),
        },
      });

      return { payment, booking: updatedBooking };
    });

    return { success: true, data: result };
  }
}
