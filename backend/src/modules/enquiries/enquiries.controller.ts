import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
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
  @Get('quotations')
  listQuotations() {
    return this.enquiriesService.listQuotations();
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post('quotations')
  saveQuotation(
    @Body() body: Record<string, any>,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.enquiriesService.saveQuotation(body, user);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post('quotations/:qid/send')
  sendSavedQuotation(
    @Param('qid') qid: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.enquiriesService.sendSavedQuotation(qid, user);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post('quotations/:qid/confirm')
  confirmQuotation(
    @Param('qid') qid: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.enquiriesService.confirmQuotation(qid, user);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Patch('quotations/:qid/status')
  updateQuotationStatus(
    @Param('qid') qid: string,
    @Body() body: { status: string },
  ) {
    return this.enquiriesService.updateQuotationStatus(qid, body.status);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post('quotations/:qid/restore')
  restoreQuotation(@Param('qid') qid: string) {
    return this.enquiriesService.restoreQuotation(qid);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Delete('quotations/:qid/permanent')
  permanentDeleteQuotation(@Param('qid') qid: string) {
    return this.enquiriesService.permanentDeleteQuotation(qid);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Delete('quotations/:qid')
  deleteQuotation(@Param('qid') qid: string) {
    return this.enquiriesService.deleteQuotation(qid);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post('quotation-presets')
  saveQuotationPreset(@Body() body: Record<string, any>) {
    return this.enquiriesService.saveQuotationPreset(body);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Delete('quotation-presets/:pid')
  deleteQuotationPreset(@Param('pid') pid: string) {
    return this.enquiriesService.deleteQuotationPreset(pid);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN, RoleName.OPERATIONS_MANAGER, RoleName.SALES_EXECUTIVE)
  @Post('send-quotation-direct')
  sendQuotationDirect(
    @Body() body: Record<string, any>,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.enquiriesService.sendQuotationDirect(body, user);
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
