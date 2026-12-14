import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { EnquiryType, LeadStatus } from '../../common/constants/enums';
import { PrismaService } from '../../database/prisma.service';
import { EmailService } from '../../integrations/email.service';
import { generateReferenceCode } from '../../common/utils/reference-code.util';
import { AuthenticatedUser } from '../../decorators/current-user.decorator';
import {
  CreateBanquetEnquiryDto,
  CreateHotelEnquiryDto,
  CreateLeadActivityDto,
  CreateSupportTicketDto,
  CreateWeddingEnquiryDto,
  ReplySupportTicketDto,
  UpdateEnquiryCrmDto,
} from './dto/enquiry.dto';

@Injectable()
export class EnquiriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly emailService: EmailService,
  ) {}

  async createHotelEnquiry(dto: CreateHotelEnquiryDto, customerId?: string | null) {
    const checkIn = new Date(dto.checkInDate);
    const checkOut = new Date(dto.checkOutDate);
    if (checkOut <= checkIn) {
      throw new BadRequestException('Check-out date must be after check-in date.');
    }

    const referenceCode = generateReferenceCode('TM-ENQ');

    const enquiry = await this.prisma.enquiry.create({
      data: {
        referenceCode,
        type: dto.type ?? EnquiryType.HOTEL,
        leadStatus: LeadStatus.NEW,
        customerId: customerId ?? null,
        destinationId: dto.destinationId || null,
        destinationText: dto.destinationText || null,
        hotelId: dto.hotelId || null,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        adults: dto.adults,
        children: dto.children ?? 0,
        roomsRequested: dto.roomsRequested,
        contactName: dto.contactName.trim(),
        contactEmail: dto.contactEmail.toLowerCase().trim(),
        contactPhone: dto.contactPhone.trim(),
        specialRequirements: dto.specialRequirements,
      },
      include: {
        hotel: { select: { name: true, city: true } },
      },
    });

    await this.emailService.sendEnquiryAcknowledgement(
      enquiry.contactEmail,
      enquiry.contactName,
      referenceCode,
      'Hotel Reservation',
      {
        hotelName: enquiry.hotel?.name,
        destinationText: enquiry.destinationText || enquiry.hotel?.city,
        checkInDate: checkIn.toISOString().slice(0, 10),
        checkOutDate: checkOut.toISOString().slice(0, 10),
        adults: enquiry.adults,
        roomsRequested: enquiry.roomsRequested,
        contactPhone: enquiry.contactPhone,
        specialRequirements: enquiry.specialRequirements,
      },
    );

    return {
      success: true,
      message: 'Your hotel enquiry has been submitted. Our team will confirm availability and share a quotation shortly.',
      data: {
        id: enquiry.id,
        referenceCode: enquiry.referenceCode,
        leadStatus: enquiry.leadStatus,
        hotel: enquiry.hotel,
      },
    };
  }

  async createWeddingEnquiry(dto: CreateWeddingEnquiryDto, customerId?: string | null) {
    const referenceCode = generateReferenceCode('TM-WED');

    const enquiry = await this.prisma.enquiry.create({
      data: {
        referenceCode,
        type: EnquiryType.WEDDING,
        leadStatus: LeadStatus.NEW,
        customerId: customerId ?? null,
        destinationId: dto.destinationId || null,
        destinationText: dto.destinationText,
        weddingVenueId: dto.weddingVenueId || null,
        eventDateRange: dto.eventDateRange,
        guestCount: dto.guestCount,
        weddingDays: dto.weddingDays ?? 2,
        approximateBudget: dto.approximateBudget,
        needsAccommodation: dto.needsAccommodation ?? false,
        needsCatering: dto.needsCatering ?? false,
        needsDecoration: dto.needsDecoration ?? false,
        needsPhotography: dto.needsPhotography ?? false,
        contactName: dto.contactName.trim(),
        contactEmail: dto.contactEmail.toLowerCase().trim(),
        contactPhone: dto.contactPhone.trim(),
        specialRequirements: dto.specialRequirements,
      },
    });

    await this.emailService.sendEnquiryAcknowledgement(
      enquiry.contactEmail,
      enquiry.contactName,
      referenceCode,
      'Destination Wedding',
    );

    return {
      success: true,
      message: 'Your destination wedding enquiry has been received. A dedicated wedding specialist will contact you.',
      data: {
        id: enquiry.id,
        referenceCode: enquiry.referenceCode,
        leadStatus: enquiry.leadStatus,
      },
    };
  }

  async createBanquetEnquiry(dto: CreateBanquetEnquiryDto, customerId?: string | null) {
    const referenceCode = generateReferenceCode('TM-EVT');

    const enquiry = await this.prisma.enquiry.create({
      data: {
        referenceCode,
        type: EnquiryType.BANQUET,
        leadStatus: LeadStatus.NEW,
        customerId: customerId ?? null,
        banquetId: dto.banquetId || null,
        hotelId: dto.hotelId || null,
        destinationText: dto.destinationText,
        eventDateRange: dto.eventDateRange,
        guestCount: dto.guestCount,
        approximateBudget: dto.approximateBudget,
        contactName: dto.contactName.trim(),
        contactEmail: dto.contactEmail.toLowerCase().trim(),
        contactPhone: dto.contactPhone.trim(),
        specialRequirements: dto.specialRequirements,
      },
    });

    await this.emailService.sendEnquiryAcknowledgement(
      enquiry.contactEmail,
      enquiry.contactName,
      referenceCode,
      'Banquet & Event Venue',
    );

    return {
      success: true,
      message: 'Your banquet & event enquiry has been received.',
      data: {
        id: enquiry.id,
        referenceCode: enquiry.referenceCode,
        leadStatus: enquiry.leadStatus,
      },
    };
  }

  async listForAdmin(params: { status?: LeadStatus; type?: EnquiryType; search?: string; page?: number; limit?: number }) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const where: Prisma.EnquiryWhereInput = {};

    if (params.status) where.leadStatus = params.status;
    if (params.type) where.type = params.type;
    if (params.search) {
      where.OR = [
        { referenceCode: { contains: params.search } },
        { contactName: { contains: params.search } },
        { contactEmail: { contains: params.search } },
        { destinationText: { contains: params.search } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.enquiry.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          hotel: { select: { name: true, city: true } },
          weddingVenue: { select: { name: true, city: true } },
          banquet: { select: { name: true, city: true } },
          assignedStaff: { select: { id: true, designation: true, user: { select: { fullName: true } } } },
          activities: { orderBy: { createdAt: 'desc' }, take: 3 },
        },
      }),
      this.prisma.enquiry.count({ where }),
    ]);

    return {
      success: true,
      data: items,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async updateCrm(id: string, dto: UpdateEnquiryCrmDto, user: AuthenticatedUser) {
    const existing = await this.prisma.enquiry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Enquiry not found.');

    const updated = await this.prisma.$transaction(async (tx) => {
      const enq = await tx.enquiry.update({
        where: { id },
        data: {
          ...(dto.leadStatus ? { leadStatus: dto.leadStatus } : {}),
          ...(dto.assignedStaffId !== undefined ? { assignedStaffId: dto.assignedStaffId } : {}),
          ...(dto.followUpDate ? { followUpDate: new Date(dto.followUpDate) } : {}),
          ...(dto.internalNotes !== undefined ? { internalNotes: dto.internalNotes } : {}),
        },
      });
      await tx.leadActivity.create({
        data: {
          enquiryId: id,
          staffId: user.staffId ?? null,
          activityType: 'STATUS_UPDATE',
          summary: `Lead updated by ${user.fullName}${dto.leadStatus ? ` -> ${dto.leadStatus}` : ''}`,
        },
      });
      return enq;
    });

    return { success: true, data: updated };
  }

  async addActivity(id: string, dto: CreateLeadActivityDto, user: AuthenticatedUser) {
    const existing = await this.prisma.enquiry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Enquiry not found.');

    const activity = await this.prisma.leadActivity.create({
      data: {
        enquiryId: id,
        staffId: user.staffId ?? null,
        activityType: dto.activityType,
        summary: dto.summary,
      },
    });
    return { success: true, data: activity };
  }

  async getMyEnquiries(customerId: string | null | undefined, email: string) {
    const items = await this.prisma.enquiry.findMany({
      where: {
        OR: [
          ...(customerId ? [{ customerId }] : []),
          { contactEmail: email.toLowerCase() },
        ],
      },
      orderBy: { createdAt: 'desc' },
      include: {
        hotel: { select: { name: true, city: true, slug: true } },
        weddingVenue: { select: { name: true, city: true, slug: true } },
      },
    });
    return { success: true, data: items };
  }

  async createSupportTicket(
    desk: 'USER' | 'PARTNER',
    dto: CreateSupportTicketDto,
    customerId?: string | null,
  ) {
    const isPartner = desk === 'PARTNER';
    const referenceCode = generateReferenceCode(isPartner ? 'TM-PSUP' : 'TM-USUP');
    const priority = (dto.priority || 'NORMAL').toUpperCase();

    const formattedDetails = [
      `[PRIORITY: ${priority}]`,
      `[CATEGORY: ${dto.category.trim()}]`,
      `[SUBJECT: ${dto.subject.trim()}]`,
      isPartner && dto.businessName?.trim() ? `[BUSINESS: ${dto.businessName.trim()}]` : null,
      isPartner && dto.hotelName?.trim() ? `[PROPERTY: ${dto.hotelName.trim()}]` : null,
      '',
      dto.message.trim(),
    ]
      .filter((line) => line !== null)
      .join('\n');

    const enquiry = await this.prisma.enquiry.create({
      data: {
        referenceCode,
        type: isPartner ? EnquiryType.PARTNER_SUPPORT : EnquiryType.USER_SUPPORT,
        leadStatus: LeadStatus.NEW,
        customerId: customerId ?? null,
        hotelId: dto.hotelId || null,
        destinationText: isPartner
          ? (dto.businessName?.trim() || dto.category.trim())
          : dto.category.trim(),
        contactName: dto.contactName.trim(),
        contactEmail: dto.contactEmail.toLowerCase().trim(),
        contactPhone: dto.contactPhone.trim(),
        specialRequirements: formattedDetails,
        internalNotes: `Priority: ${priority} | Subject: ${dto.subject.trim()}`,
      },
    });

    const mailStatus = await this.emailService.sendSupportTicketEmails({
      desk,
      referenceCode,
      contactName: enquiry.contactName,
      contactEmail: enquiry.contactEmail,
      contactPhone: enquiry.contactPhone,
      category: dto.category.trim(),
      priority,
      subject: dto.subject.trim(),
      message: dto.message.trim(),
      businessName: dto.businessName?.trim() || null,
      hotelName: dto.hotelName?.trim() || null,
    });

    return {
      success: true,
      message: isPartner
        ? `Partner support ticket ${referenceCode} created. A confirmation email has been sent to ${enquiry.contactEmail} and our partner desk has been notified.`
        : `Support ticket ${referenceCode} created. A confirmation email has been sent to ${enquiry.contactEmail} and our concierge desk has been notified.`,
      data: {
        id: enquiry.id,
        referenceCode: enquiry.referenceCode,
        type: enquiry.type,
        leadStatus: enquiry.leadStatus,
        mailStatus,
      },
    };
  }

  async getMySupportTickets(email: string, desk?: 'USER' | 'PARTNER') {
    const typeFilter =
      desk === 'PARTNER'
        ? EnquiryType.PARTNER_SUPPORT
        : desk === 'USER'
          ? EnquiryType.USER_SUPPORT
          : { in: [EnquiryType.USER_SUPPORT, EnquiryType.PARTNER_SUPPORT] };

    const items = await this.prisma.enquiry.findMany({
      where: {
        contactEmail: email.toLowerCase(),
        type: typeFilter,
      },
      orderBy: { createdAt: 'desc' },
      include: {
        activities: { orderBy: { createdAt: 'desc' } },
      },
    });
    return { success: true, data: items };
  }

  async replyToSupportTicket(
    id: string,
    dto: ReplySupportTicketDto,
    admin: AuthenticatedUser,
  ) {
    const existing = await this.prisma.enquiry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Support ticket not found.');

    const desk: 'USER' | 'PARTNER' =
      existing.type === EnquiryType.PARTNER_SUPPORT ? 'PARTNER' : 'USER';

    const emailSent = await this.emailService.sendSupportAdminReply({
      to: existing.contactEmail,
      contactName: existing.contactName,
      referenceCode: existing.referenceCode,
      desk,
      replyMessage: dto.message.trim(),
      adminName: admin.fullName,
      status: dto.leadStatus,
    });

    const updated = await this.prisma.$transaction(async (tx) => {
      const enq = await tx.enquiry.update({
        where: { id },
        data: {
          ...(dto.leadStatus ? { leadStatus: dto.leadStatus } : {}),
        },
      });
      await tx.leadActivity.create({
        data: {
          enquiryId: id,
          staffId: admin.staffId ?? null,
          activityType: 'EMAIL_REPLY',
          summary: `Reply sent to ${existing.contactEmail} by ${admin.fullName}: ${dto.message.trim()}`,
        },
      });
      return enq;
    });

    return {
      success: true,
      message: emailSent
        ? `Reply emailed to ${existing.contactEmail} and logged on ticket ${existing.referenceCode}.`
        : `Reply logged on ticket ${existing.referenceCode} (SMTP email could not be delivered).`,
      data: { ...updated, emailSent },
    };
  }
}
