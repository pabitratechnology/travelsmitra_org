import { Body, Controller, Post } from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('verify')
  verify(
    @Body()
    body: {
      bookingId: string;
      gatewayOrderId: string;
      gatewayPaymentId: string;
      gatewaySignature: string;
      amount: number;
      paymentMethod?: string;
    },
  ) {
    return this.paymentsService.recordVerifiedPayment(body);
  }
}
