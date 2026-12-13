import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { RoleName } from '../../common/constants/enums';
import { Roles } from '../../decorators/roles.decorator';
import { AuthenticatedUser, CurrentUser } from '../../decorators/current-user.decorator';
import { PartnersService } from './partners.service';

@Roles(RoleName.HOTEL_PARTNER)
@Controller('partners')
export class PartnersController {
  constructor(private readonly partnersService: PartnersService) {}

  @Get('dashboard')
  getDashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.partnersService.getDashboard(user.partnerId);
  }

  @Get('hotels')
  getMyHotels(@CurrentUser() user: AuthenticatedUser) {
    return this.partnersService.getMyHotels(user.partnerId);
  }

  @Get('enquiries')
  getMyEnquiries(@CurrentUser() user: AuthenticatedUser) {
    return this.partnersService.getMyEnquiries(user.partnerId);
  }

  @Patch('profile')
  updateProfile(
    @Body()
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
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.partnersService.updateProfile(user.partnerId, body);
  }

  @Patch('bookings/:id/respond')
  respondToBooking(
    @Param('id') id: string,
    @Body() body: { action: 'ACCEPT' | 'REJECT'; remarks?: string },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.partnersService.respondToBooking(id, user.partnerId, body.action, body.remarks);
  }
}
