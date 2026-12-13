import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { BookingStatus, RoleName } from '../../common/constants/enums';
import { Roles } from '../../decorators/roles.decorator';
import { AuthenticatedUser, CurrentUser } from '../../decorators/current-user.decorator';
import { BookingsService } from './bookings.service';
import { CreateBookingDto, UpdateBookingStatusDto } from './dto/booking.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get('my')
  getMyBookings(@CurrentUser() user: AuthenticatedUser) {
    return this.bookingsService.getMyBookings(user.customerId);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Get()
  listAll(@Query('status') status?: BookingStatus) {
    return this.bookingsService.listAll(status);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post()
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: AuthenticatedUser) {
    return this.bookingsService.createBooking(dto, user);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER)
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateBookingStatusDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.bookingsService.updateStatus(id, dto, user);
  }
}
