import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApprovalStatus, RoleName, SettlementStatus } from '../../common/constants/enums';
import { Roles } from '../../decorators/roles.decorator';
import { AuthenticatedUser, CurrentUser } from '../../decorators/current-user.decorator';
import { AdminService } from './admin.service';

@Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  getOverview() {
    return this.adminService.getOverview();
  }

  @Get('analytics')
  getAnalytics() {
    return this.adminService.getAnalytics();
  }

  @Get('hotels')
  listAllHotels() {
    return this.adminService.listAllHotels();
  }

  @Get('bookings')
  listAllBookings() {
    return this.adminService.listAllBookings();
  }

  @Get('weddings')
  listWeddingsAndEvents() {
    return this.adminService.listWeddingsAndEvents();
  }

  @Patch('vendors/:id/status')
  updateVendorStatus(@Param('id') id: string, @Body() body: { status: ApprovalStatus }) {
    return this.adminService.updateVendorStatus(id, body.status);
  }

  @Get('users')
  listUsers() {
    return this.adminService.listUsers();
  }

  @Get('users/:id')
  getUserDetail(@Param('id') id: string) {
    return this.adminService.getUserDetail(id);
  }

  @Post('users')
  createUser(
    @Body()
    body: {
      fullName: string;
      email: string;
      phone?: string;
      password: string;
      role: RoleName;
      businessName?: string;
      city?: string;
      state?: string;
      isEmailVerified?: boolean;
      isActive?: boolean;
    },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.adminService.createUser(body, user);
  }

  @Post('hotels')
  createHotel(
    @Body()
    body: {
      name: string;
      destinationId?: string;
      category: string;
      starRating?: number;
      city: string;
      state: string;
      address: string;
      pinCode?: string;
      country?: string;
      contactEmail?: string;
      contactPhone?: string;
      checkInTime?: string;
      checkOutTime?: string;
      startingPrice?: number;
      tagline?: string;
      description: string;
      policies?: string;
      cancellationPolicy?: string;
      facilities?: string[];
      nearbyAttractions?: string[];
      coverImageUrl?: string;
      hasWeddingFacilities?: boolean;
      hasBanquetFacilities?: boolean;
      isFeatured?: boolean;
    },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.adminService.createHotel(body, user);
  }

  @Post('wedding-venues')
  createWeddingVenue(
    @Body()
    body: {
      name: string;
      destinationId?: string;
      style: string;
      location: string;
      city: string;
      state: string;
      guestCapacityMin?: number;
      guestCapacityMax?: number;
      startingPackagePrice?: number;
      description: string;
      coverImageUrl?: string;
      hasCatering?: boolean;
      hasDecoration?: boolean;
    },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.adminService.createWeddingVenue(body, user);
  }

  @Post('banquets')
  createBanquet(
    @Body()
    body: {
      name: string;
      spaceType: string;
      city: string;
      state: string;
      seatingCapacity: number;
      floatingCapacity?: number;
      areaSqFt?: number;
      startingPrice?: number;
      description: string;
      coverImageUrl?: string;
    },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.adminService.createBanquet(body, user);
  }

  @Patch('users/:id')
  updateUser(
    @Param('id') id: string,
    @Body()
    body: {
      fullName?: string;
      phone?: string;
      role?: RoleName;
      isEmailVerified?: boolean;
      isActive?: boolean;
    },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.adminService.updateUser(id, body, user);
  }

  @Get('reviews')
  listReviews() {
    return this.adminService.listReviews();
  }

  @Patch('reviews/:id/approval')
  toggleReviewApproval(@Param('id') id: string, @Body() body: { isApproved: boolean }) {
    return this.adminService.toggleReviewApproval(id, body.isApproved);
  }

  @Get('audit-logs')
  listAuditLogs() {
    return this.adminService.listAuditLogs();
  }

  @Get('settings')
  getPlatformSettings() {
    return this.adminService.getPlatformSettings();
  }

  @Post('settings/seo')
  upsertSeoSetting(
    @Body()
    body: {
      pageKey: string;
      title: string;
      description: string;
      canonicalUrl?: string;
      keywords?: string;
    },
  ) {
    return this.adminService.upsertSeoSetting(body);
  }

  @Get('partners')
  listPartners(@Query('status') status?: ApprovalStatus) {
    return this.adminService.listPartners(status);
  }

  @Patch('partners/:id/status')
  updatePartnerStatus(
    @Param('id') id: string,
    @Body() body: { status: ApprovalStatus; notes?: string },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.adminService.updatePartnerStatus(id, body.status, body.notes, user.id);
  }

  @Get('commissions')
  listCommissions(@Query('status') status?: SettlementStatus) {
    return this.adminService.listCommissions(status);
  }

  @Patch('commissions/:id/settle')
  settleCommission(@Param('id') id: string) {
    return this.adminService.settleCommission(id);
  }
}
