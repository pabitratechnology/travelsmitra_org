import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { EnquiryType, LeadStatus, RoleName } from '../../common/constants/enums';
import { Public } from '../../decorators/public.decorator';
import { Roles } from '../../decorators/roles.decorator';
import { AuthenticatedUser, CurrentUser } from '../../decorators/current-user.decorator';
import { EnquiriesService } from './enquiries.service';
import {
  CreateBanquetEnquiryDto,
  CreateHotelEnquiryDto,
  CreateLeadActivityDto,
  CreateSupportTicketDto,
  CreateWeddingEnquiryDto,
  ReplySupportTicketDto,
  UpdateEnquiryCrmDto,
} from './dto/enquiry.dto';

@Controller('enquiries')
export class EnquiriesController {
  constructor(private readonly enquiriesService: EnquiriesService) {}

  @Public()
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Post('hotel')
  createHotelEnquiry(@Body() dto: CreateHotelEnquiryDto) {
    return this.enquiriesService.createHotelEnquiry(dto);
  }

  @Public()
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Post('wedding')
  createWeddingEnquiry(@Body() dto: CreateWeddingEnquiryDto) {
    return this.enquiriesService.createWeddingEnquiry(dto);
  }

  @Public()
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @Post('banquet')
  createBanquetEnquiry(@Body() dto: CreateBanquetEnquiryDto) {
    return this.enquiriesService.createBanquetEnquiry(dto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('support/user')
  createUserSupportTicket(@Body() dto: CreateSupportTicketDto) {
    return this.enquiriesService.createSupportTicket('USER', dto);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post('support/partner')
  createPartnerSupportTicket(@Body() dto: CreateSupportTicketDto) {
    return this.enquiriesService.createSupportTicket('PARTNER', dto);
  }

  @Get('my-support')
  getMySupportTickets(
    @CurrentUser() user: AuthenticatedUser,
    @Query('desk') desk?: 'USER' | 'PARTNER',
  ) {
    return this.enquiriesService.getMySupportTickets(user.email, desk);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post(':id/support-reply')
  replyToSupportTicket(
    @Param('id') id: string,
    @Body() dto: ReplySupportTicketDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.enquiriesService.replyToSupportTicket(id, dto, user);
  }

  @Get('my')
  getMyEnquiries(@CurrentUser() user: AuthenticatedUser) {
    return this.enquiriesService.getMyEnquiries(user.customerId, user.email);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Get('admin')
  listForAdmin(
    @Query('status') status?: LeadStatus,
    @Query('type') type?: EnquiryType,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.enquiriesService.listForAdmin({
      status,
      type,
      search,
      page: page ? parseInt(page, 10) : 1,
      limit: limit ? parseInt(limit, 10) : 20,
    });
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Patch(':id')
  updateCrm(
    @Param('id') id: string,
    @Body() dto: UpdateEnquiryCrmDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.enquiriesService.updateCrm(id, dto, user);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post(':id/activities')
  addActivity(
    @Param('id') id: string,
    @Body() dto: CreateLeadActivityDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.enquiriesService.addActivity(id, dto, user);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post(':id/send-quotation')
  sendQuotation(
    @Param('id') id: string,
    @Body() body: Record<string, any>,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.enquiriesService.sendQuotation(id, body, user);
  }
}
