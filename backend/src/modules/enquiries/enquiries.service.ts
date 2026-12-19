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

  async sendQuotationDirect(
    body: {
      quotationNumber?: string;
      referenceCode?: string;
      validUntil?: string;
      clientName?: string;
      clientEmail?: string;
      clientPhone?: string;
      destination?: string;
      checkInDate?: string;
      checkOutDate?: string;
      guestsSummary?: string;
      items?: Array<{
        hotelName?: string;
        roomCategory?: string;
        mealPlan?: string;
        roomsOrQty?: number;
        nightsOrDays?: number;
        unitRate?: number;
        lineTotal?: number;
      }>;
      itineraryDays?: Array<{ day?: string; title?: string; details?: string }>;
      subtotal?: number;
      discount?: number;
      serviceFee?: number;
      gstPercent?: number;
      gstAmount?: number;
      grandTotal?: number;
      advancePercent?: number;
      advanceAmount?: number;
      balanceAmount?: number;
      inclusions?: string[];
      exclusions?: string[];
      checkInPolicy?: string;
      cancellationPolicy?: string;
      termsAndConditions?: string;
      paymentNotes?: string;
      bankDetails?: string;
    },
    admin: AuthenticatedUser,
  ) {
    const recipientEmail = (body.clientEmail || '').trim();
    if (!recipientEmail) {
      throw new BadRequestException('Client email address is required to send quotation.');
    }
    const refCode = body.referenceCode?.trim() || 'DIRECT';
    const quotationNumber =
      body.quotationNumber?.trim() || `HTM-QT-${refCode.replace(/^TM-/, '')}`;
    const { emailSent } = await this.dispatchQuotationEmails(
      recipientEmail,
      quotationNumber,
      refCode,
      body,
      body.clientName || 'Valued Guest',
      body.clientPhone || '',
    );
    const saved = await this.saveQuotation(
      { ...body, quotationNumber, referenceCode: refCode, status: 'SENT' },
      admin,
    );
    return {
      success: true,
      message: emailSent
        ? `Quotation ${quotationNumber} saved & emailed to ${recipientEmail} (sent by ${admin.fullName}).`
        : `Quotation ${quotationNumber} saved, but SMTP delivery failed.`,
      data: { ...saved.data, emailSent, quotationNumber },
    };
  }

  private async dispatchQuotationEmails(
    recipientEmail: string,
    quotationNumber: string,
    referenceCode: string,
    body: {
      validUntil?: string;
      clientName?: string;
      clientPhone?: string;
      destination?: string;
      checkInDate?: string;
      checkOutDate?: string;
      guestsSummary?: string;
      items?: Array<{
        hotelName?: string;
        roomCategory?: string;
        mealPlan?: string;
        roomsOrQty?: number;
        nightsOrDays?: number;
        unitRate?: number;
        lineTotal?: number;
      }>;
      itineraryDays?: Array<{ day?: string; title?: string; details?: string }>;
      subtotal?: number;
      discount?: number;
      serviceFee?: number;
      gstPercent?: number;
      gstAmount?: number;
      grandTotal?: number;
      advancePercent?: number;
      advanceAmount?: number;
      balanceAmount?: number;
      inclusions?: string[];
      exclusions?: string[];
      checkInPolicy?: string;
      cancellationPolicy?: string;
      termsAndConditions?: string;
      paymentNotes?: string;
      bankDetails?: string;
    },
    fallbackName: string,
    fallbackPhone: string,
  ) {
    const grandTotal = Number(body.grandTotal || 0);
    const fmt = (v: number) =>
      new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(v));

    const items = Array.isArray(body.items) ? body.items : [];
    const itemsRowsHtml = items
      .map(
        (item, idx) => `
          <tr>
            <td style="padding:10px 12px;border-bottom:1px solid #E2DDD3;font-size:13px;color:#10253A;">${idx + 1}. <strong>${item.hotelName || 'Property'}</strong><br/><span style="color:#667085;font-size:12px;">${item.roomCategory || 'Standard Room'}</span></td>
            <td style="padding:10px 12px;border-bottom:1px solid #E2DDD3;font-size:12px;color:#344054;">${item.mealPlan || 'CP'}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #E2DDD3;font-size:13px;color:#10253A;text-align:center;">${item.roomsOrQty ?? 1}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #E2DDD3;font-size:13px;color:#10253A;text-align:center;">${item.nightsOrDays ?? 1}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #E2DDD3;font-size:13px;color:#10253A;text-align:right;">₹${fmt(Number(item.unitRate || 0))}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #E2DDD3;font-size:13px;font-weight:700;color:#10253A;text-align:right;">₹${fmt(Number(item.lineTotal || 0))}</td>
          </tr>`,
      )
      .join('');

    const itineraryHtml = (body.itineraryDays || [])
      .filter((d) => d.title?.trim() || d.details?.trim())
      .map(
        (d) =>
          `<li style="margin-bottom:6px;"><strong>${d.day || 'Day'} — ${d.title || ''}:</strong> ${d.details || ''}</li>`,
      )
      .join('');

    const inclusionsHtml = (body.inclusions || [])
      .filter((s) => s.trim())
      .map((s) => `<li style="margin-bottom:4px;">${s}</li>`)
      .join('');
    const exclusionsHtml = (body.exclusions || [])
      .filter((s) => s.trim())
      .map((s) => `<li style="margin-bottom:4px;">${s}</li>`)
      .join('');

    const html = `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:720px;margin:0 auto;background:#F8F6F2;padding:24px;">
        <div style="background:#10253A;color:#F8F6F2;padding:24px 28px;border-radius:14px 14px 0 0;border-bottom:4px solid #C6A15B;">
          <p style="margin:0;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:#C6A15B;">Hotel Travel Mitra · Verified Hospitality Desk</p>
          <h1 style="margin:6px 0 4px;font-size:24px;font-weight:700;color:#FFFFFF;">Official Stay & Event Quotation</h1>
          <p style="margin:0;font-size:13px;color:#D0D7DE;">Quotation No: <strong>${quotationNumber}</strong> &nbsp;|&nbsp; Ref: <strong>${referenceCode}</strong>${body.validUntil ? ` &nbsp;|&nbsp; Valid Until: <strong>${body.validUntil}</strong>` : ''}</p>
        </div>
        <div style="background:#FFFFFF;padding:24px 28px;border:1px solid #E2DDD3;border-top:none;">
          <table style="width:100%;border-collapse:collapse;margin-bottom:18px;background:#FBF9F5;border:1px solid #ECE6DC;border-radius:8px;">
            <tr>
              <td style="padding:12px 16px;font-size:13px;color:#344054;vertical-align:top;">
                <strong style="color:#10253A;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Prepared For</strong><br/>
                <span style="font-size:15px;font-weight:700;color:#10253A;">${body.clientName || fallbackName}</span><br/>
                ${recipientEmail}<br/>
                ${body.clientPhone || fallbackPhone}
              </td>
              <td style="padding:12px 16px;font-size:13px;color:#344054;vertical-align:top;text-align:right;">
                <strong style="color:#10253A;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Itinerary Summary</strong><br/>
                ${body.destination ? `Destination: <strong>${body.destination}</strong><br/>` : ''}
                ${body.checkInDate ? `Dates: <strong>${body.checkInDate}</strong>${body.checkOutDate ? ` → <strong>${body.checkOutDate}</strong>` : ''}<br/>` : ''}
                ${body.guestsSummary ? `Party: <strong>${body.guestsSummary}</strong>` : ''}
              </td>
            </tr>
          </table>

          <h2 style="font-size:13px;text-transform:uppercase;letter-spacing:1.5px;color:#10253A;border-bottom:2px solid #C6A15B;padding-bottom:6px;margin:0 0 10px;">Page 1 · Itemized Hotels, Rooms & Plans</h2>
          <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
            <thead>
              <tr style="background:#10253A;color:#FFFFFF;font-size:11px;text-transform:uppercase;letter-spacing:0.8px;">
                <th style="padding:9px 12px;text-align:left;">Property & Category</th>
                <th style="padding:9px 12px;text-align:left;">Plan</th>
                <th style="padding:9px 12px;text-align:center;">Qty</th>
                <th style="padding:9px 12px;text-align:center;">Nights</th>
                <th style="padding:9px 12px;text-align:right;">Rate</th>
                <th style="padding:9px 12px;text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>${itemsRowsHtml}</tbody>
          </table>

          ${itineraryHtml ? `<h3 style="font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:#10253A;margin:14px 0 6px;">Schedule & Itinerary Highlights</h3><ul style="margin:0 0 16px;padding-left:18px;font-size:13px;color:#344054;">${itineraryHtml}</ul>` : ''}

          <table style="width:100%;border-collapse:collapse;margin-bottom:22px;">
            <tr>
              <td style="width:55%;vertical-align:top;padding-right:16px;font-size:12px;color:#475467;">
                ${body.paymentNotes ? `<p style="margin:0 0 8px;"><strong>Payment Notes:</strong><br/>${body.paymentNotes.replace(/\n/g, '<br/>')}</p>` : ''}
                ${body.bankDetails ? `<p style="margin:0;"><strong>Bank / UPI Details:</strong><br/>${body.bankDetails.replace(/\n/g, '<br/>')}</p>` : ''}
              </td>
              <td style="width:45%;vertical-align:top;background:#FBF9F5;padding:12px 16px;border:1px solid #ECE6DC;border-radius:8px;">
                <table style="width:100%;font-size:13px;color:#344054;">
                  <tr><td>Subtotal</td><td style="text-align:right;">₹${fmt(Number(body.subtotal || 0))}</td></tr>
                  ${Number(body.discount || 0) > 0 ? `<tr><td>Privilege Discount</td><td style="text-align:right;color:#087E83;">- ₹${fmt(Number(body.discount || 0))}</td></tr>` : ''}
                  ${Number(body.serviceFee || 0) > 0 ? `<tr><td>Service & Concierge</td><td style="text-align:right;">₹${fmt(Number(body.serviceFee || 0))}</td></tr>` : ''}
                  <tr><td>GST (${Number(body.gstPercent ?? 12)}%)</td><td style="text-align:right;">₹${fmt(Number(body.gstAmount || 0))}</td></tr>
                  <tr><td style="padding-top:8px;border-top:2px solid #10253A;font-weight:700;font-size:15px;color:#10253A;">Grand Total</td><td style="padding-top:8px;border-top:2px solid #10253A;text-align:right;font-weight:700;font-size:15px;color:#B85C32;">₹${fmt(grandTotal)}</td></tr>
                  <tr><td style="font-size:12px;color:#667085;">Booking Advance (${Number(body.advancePercent ?? 30)}%)</td><td style="text-align:right;font-size:12px;font-weight:600;">₹${fmt(Number(body.advanceAmount || 0))}</td></tr>
                  <tr><td style="font-size:12px;color:#667085;">Balance Payable</td><td style="text-align:right;font-size:12px;">₹${fmt(Number(body.balanceAmount || 0))}</td></tr>
                </table>
              </td>
            </tr>
          </table>

          <h2 style="font-size:13px;text-transform:uppercase;letter-spacing:1.5px;color:#10253A;border-bottom:2px solid #C6A15B;padding-bottom:6px;margin:20px 0 12px;">Page 2 · Inclusions, Policies & Terms</h2>
          ${inclusionsHtml ? `<p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#087E83;">Inclusions</p><ul style="margin:0 0 14px;padding-left:18px;font-size:13px;color:#344054;">${inclusionsHtml}</ul>` : ''}
          ${exclusionsHtml ? `<p style="margin:0 0 6px;font-size:13px;font-weight:700;color:#B42318;">Exclusions</p><ul style="margin:0 0 14px;padding-left:18px;font-size:13px;color:#344054;">${exclusionsHtml}</ul>` : ''}
          ${body.checkInPolicy ? `<p style="margin:0 0 12px;font-size:13px;color:#344054;"><strong style="color:#10253A;">Check-In & Child Policy:</strong><br/>${body.checkInPolicy.replace(/\n/g, '<br/>')}</p>` : ''}
          ${body.cancellationPolicy ? `<p style="margin:0 0 12px;font-size:13px;color:#344054;"><strong style="color:#10253A;">Cancellation & Refund Policy:</strong><br/>${body.cancellationPolicy.replace(/\n/g, '<br/>')}</p>` : ''}
          ${body.termsAndConditions ? `<p style="margin:0 0 12px;font-size:13px;color:#344054;"><strong style="color:#10253A;">Terms & Conditions:</strong><br/>${body.termsAndConditions.replace(/\n/g, '<br/>')}</p>` : ''}
        </div>
        <div style="background:#10253A;color:#D0D7DE;padding:16px 28px;border-radius:0 0 14px 14px;font-size:12px;text-align:center;">
          <strong style="color:#FFFFFF;">Hotel Travel Mitra</strong> &nbsp;·&nbsp; +91 89262 56472 &nbsp;|&nbsp; +91 83390 15475 &nbsp;|&nbsp; hoteltravelmitra@gmail.com<br/>
          <span style="color:#98A2B3;">https://www.hoteltravelmitra.com</span>
        </div>
      </div>
    `;

    const adminCc = this.emailService
      .getBookingAdminEmails()
      .filter((e) => e.toLowerCase() !== recipientEmail.toLowerCase());

    const emailSubject = `Hotel Travel Mitra Quotation ${quotationNumber} (Ref ${referenceCode})`;
    const emailSent = await this.emailService.sendEmail({
      to: recipientEmail,
      subject: emailSubject,
      html,
    });
    for (const adminEmail of adminCc) {
      await this.emailService.sendEmail({
        to: adminEmail,
        subject: `[Admin Copy] ${emailSubject}`,
        html,
      });
    }
    return { emailSent };
  }

  async sendQuotation(
    id: string,
    body: {
      quotationNumber?: string;
      validUntil?: string;
      clientName?: string;
      clientEmail?: string;
      clientPhone?: string;
      destination?: string;
      checkInDate?: string;
      checkOutDate?: string;
      guestsSummary?: string;
      items?: Array<{
        hotelName?: string;
        roomCategory?: string;
        mealPlan?: string;
        roomsOrQty?: number;
        nightsOrDays?: number;
        unitRate?: number;
        lineTotal?: number;
      }>;
      itineraryDays?: Array<{ day?: string; title?: string; details?: string }>;
      subtotal?: number;
      discount?: number;
      serviceFee?: number;
      gstPercent?: number;
      gstAmount?: number;
      grandTotal?: number;
      advancePercent?: number;
      advanceAmount?: number;
      balanceAmount?: number;
      inclusions?: string[];
      exclusions?: string[];
      checkInPolicy?: string;
      cancellationPolicy?: string;
      termsAndConditions?: string;
      paymentNotes?: string;
      bankDetails?: string;
    },
    admin: AuthenticatedUser,
  ) {
    const existing = await this.prisma.enquiry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Enquiry not found.');

    const recipientEmail = (body.clientEmail || existing.contactEmail || '').trim();
    if (!recipientEmail) {
      throw new BadRequestException('Client email address is required to send quotation.');
    }

    const quotationNumber =
      body.quotationNumber?.trim() ||
      `HTM-QT-${existing.referenceCode.replace(/^TM-/, '')}`;
    const grandTotal = Number(body.grandTotal || 0);
    const fmt = (v: number) =>
      new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(v));

    const { emailSent } = await this.dispatchQuotationEmails(
      recipientEmail,
      quotationNumber,
      existing.referenceCode,
      body,
      existing.contactName,
      existing.contactPhone || '',
    );

    const updated = await this.prisma.$transaction(async (tx) => {
      const enq = await tx.enquiry.update({
        where: { id },
        data: {
          leadStatus: LeadStatus.QUOTATION_SENT,
          assignedStaffId: existing.assignedStaffId ?? admin.staffId ?? null,
        },
      });
      await tx.leadActivity.create({
        data: {
          enquiryId: id,
          staffId: admin.staffId ?? null,
          activityType: 'QUOTATION_SENT',
          summary: `Quotation ${quotationNumber} (₹${fmt(grandTotal)}) sent to ${recipientEmail} by ${admin.fullName}.`,
        },
      });
      return enq;
    });

    const saved = await this.saveQuotation(
      { ...body, quotationNumber, referenceCode: existing.referenceCode, enquiryId: id, status: 'SENT' },
      admin,
    );

    return {
      success: true,
      message: emailSent
        ? `Quotation ${quotationNumber} emailed to ${recipientEmail} and lead marked as QUOTATION_SENT.`
        : `Quotation ${quotationNumber} saved & lead marked as QUOTATION_SENT (SMTP could not deliver).`,
      data: { ...updated, quotation: saved.data, emailSent, quotationNumber },
    };
  }

  private async upsertRatePresetsFromItems(
    items: Array<{
      hotelId?: string;
      hotelName?: string;
      roomCategory?: string;
      mealPlan?: string;
      unitRate?: number;
    }>,
  ) {
    for (const item of items) {
      const hotelName = (item.hotelName || '').trim();
      const roomCategory = (item.roomCategory || '').trim() || 'Standard Room';
      const mealPlan = (item.mealPlan || '').trim() || 'CP (Room + Breakfast)';
      const unitRate = Number(item.unitRate || 0);
      if (!hotelName || unitRate <= 0) continue;
      await this.prisma.quotationRatePreset.upsert({
        where: {
          hotelName_roomCategory_mealPlan: { hotelName, roomCategory, mealPlan },
        },
        update: {
          unitRate,
          ...(item.hotelId ? { hotelId: item.hotelId } : {}),
        },
        create: {
          hotelId: item.hotelId || null,
          hotelName,
          roomCategory,
          mealPlan,
          unitRate,
        },
      });
    }
  }

  async listQuotations() {
    const [allRows, presets] = await Promise.all([
      this.prisma.quotation.findMany({ orderBy: { updatedAt: 'desc' } }),
      this.prisma.quotationRatePreset.findMany({ orderBy: [{ hotelName: 'asc' }, { updatedAt: 'desc' }] }),
    ]);
    const quotations = allRows.filter((q) => !q.isDeleted);
    const trashedQuotations = allRows.filter((q) => q.isDeleted);
    const total = quotations.length;
    const draft = quotations.filter((q) => q.status === 'DRAFT').length;
    const sent = quotations.filter((q) => q.status === 'SENT').length;
    const confirmed = quotations.filter((q) => q.status === 'CONFIRMED').length;
    const completed = quotations.filter((q) => q.status === 'COMPLETED').length;
    const cancelled = quotations.filter((q) => q.status === 'CANCELLED').length;
    const totalQuotedValue = quotations.reduce((sum, q) => sum + Number(q.grandTotal || 0), 0);
    const confirmedValue = quotations
      .filter((q) => q.status === 'CONFIRMED' || q.status === 'COMPLETED')
      .reduce((sum, q) => sum + Number(q.grandTotal || 0), 0);
    const conversionRate = total > 0 ? Math.round(((confirmed + completed) / total) * 100) : 0;

    return {
      success: true,
      data: {
        quotations,
        trashedQuotations,
        presets,
        stats: {
          total,
          draft,
          sent,
          confirmed,
          completed,
          cancelled,
          trashed: trashedQuotations.length,
          totalQuotedValue,
          confirmedValue,
          conversionRate,
        },
      },
    };
  }

  async saveQuotation(body: Record<string, any>, admin: AuthenticatedUser) {
    const quotationNumber =
      String(body.quotationNumber || '').trim() ||
      `HTM-QT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const items = Array.isArray(body.items) ? body.items : [];
    const itineraryDays = Array.isArray(body.itineraryDays) ? body.itineraryDays : [];
    const status = String(body.status || 'DRAFT').toUpperCase();

    const dataPayload = {
      quotationNumber,
      referenceCode: String(body.referenceCode || 'DIRECT'),
      enquiryId: body.enquiryId ? String(body.enquiryId) : null,
      bookingCode: body.bookingCode ? String(body.bookingCode) : null,
      status,
      packageTitle: String(body.packageTitle || 'Luxury Hospitality & Stay Proposal'),
      clientName: String(body.clientName || 'Valued Guest'),
      clientEmail: String(body.clientEmail || ''),
      clientPhone: body.clientPhone ? String(body.clientPhone) : null,
      destination: body.destination ? String(body.destination) : null,
      checkInDate: body.checkInDate ? String(body.checkInDate) : null,
      checkOutDate: body.checkOutDate ? String(body.checkOutDate) : null,
      guestsSummary: body.guestsSummary ? String(body.guestsSummary) : null,
      specialNotes: body.specialNotes ? String(body.specialNotes) : null,
      itemsJson: JSON.stringify(items),
      itineraryJson: JSON.stringify(itineraryDays),
      subtotal: Number(body.subtotal || 0),
      discount: Number(body.discount || 0),
      serviceFee: Number(body.serviceFee || 0),
      gstPercent: Number(body.gstPercent ?? 12),
      gstAmount: Number(body.gstAmount || 0),
      grandTotal: Number(body.grandTotal || 0),
      advancePercent: Number(body.advancePercent ?? 30),
      advanceAmount: Number(body.advanceAmount || 0),
      balanceAmount: Number(body.balanceAmount || 0),
      highlightsText: body.highlightsText ? String(body.highlightsText) : null,
      inclusionsText: Array.isArray(body.inclusions)
        ? body.inclusions.join('\n')
        : body.inclusionsText
        ? String(body.inclusionsText)
        : null,
      exclusionsText: Array.isArray(body.exclusions)
        ? body.exclusions.join('\n')
        : body.exclusionsText
        ? String(body.exclusionsText)
        : null,
      checkInPolicy: body.checkInPolicy ? String(body.checkInPolicy) : null,
      cancellationPolicy: body.cancellationPolicy ? String(body.cancellationPolicy) : null,
      termsAndConditions: body.termsAndConditions ? String(body.termsAndConditions) : null,
      paymentNotes: body.paymentNotes ? String(body.paymentNotes) : null,
      bankDetails: body.bankDetails ? String(body.bankDetails) : null,
      validUntil: body.validUntil ? String(body.validUntil) : null,
      ...(status === 'SENT' ? { sentAt: new Date() } : {}),
      ...(status === 'CONFIRMED' ? { confirmedAt: new Date() } : {}),
      createdByName: admin.fullName,
    };

    const existing = body.id
      ? await this.prisma.quotation.findUnique({ where: { id: String(body.id) } })
      : await this.prisma.quotation.findUnique({ where: { quotationNumber } });

    const saved = existing
      ? await this.prisma.quotation.update({
          where: { id: existing.id },
          data: dataPayload,
        })
      : await this.prisma.quotation.create({ data: dataPayload });

    await this.upsertRatePresetsFromItems(items);
    const presets = await this.prisma.quotationRatePreset.findMany({
      orderBy: [{ hotelName: 'asc' }, { updatedAt: 'desc' }],
    });

    return {
      success: true,
      message: `Quotation ${saved.quotationNumber} & item prices saved to database.`,
      data: saved,
      presets,
    };
  }

  async sendSavedQuotation(qid: string, admin: AuthenticatedUser) {
    const q = await this.prisma.quotation.findUnique({ where: { id: qid } });
    if (!q) throw new NotFoundException('Saved quotation not found.');
    if (!q.clientEmail?.trim()) {
      throw new BadRequestException('Client email is required to send quotation.');
    }

    const items = JSON.parse(q.itemsJson || '[]');
    const itineraryDays = JSON.parse(q.itineraryJson || '[]');
    const { emailSent } = await this.dispatchQuotationEmails(
      q.clientEmail.trim(),
      q.quotationNumber,
      q.referenceCode,
      {
        validUntil: q.validUntil ?? undefined,
        clientName: q.clientName,
        clientPhone: q.clientPhone ?? undefined,
        destination: q.destination ?? undefined,
        checkInDate: q.checkInDate ?? undefined,
        checkOutDate: q.checkOutDate ?? undefined,
        guestsSummary: q.guestsSummary ?? undefined,
        items,
        itineraryDays,
        subtotal: q.subtotal,
        discount: q.discount,
        serviceFee: q.serviceFee,
        gstPercent: q.gstPercent,
        gstAmount: q.gstAmount,
        grandTotal: q.grandTotal,
        advancePercent: q.advancePercent,
        advanceAmount: q.advanceAmount,
        balanceAmount: q.balanceAmount,
        inclusions: (q.inclusionsText || '').split('\n').filter(Boolean),
        exclusions: (q.exclusionsText || '').split('\n').filter(Boolean),
        checkInPolicy: q.checkInPolicy ?? undefined,
        cancellationPolicy: q.cancellationPolicy ?? undefined,
        termsAndConditions: q.termsAndConditions ?? undefined,
        paymentNotes: q.paymentNotes ?? undefined,
        bankDetails: q.bankDetails ?? undefined,
      },
      q.clientName,
      q.clientPhone || '',
    );

    const updated = await this.prisma.quotation.update({
      where: { id: q.id },
      data: { status: 'SENT', sentAt: new Date() },
    });
    if (q.enquiryId) {
      await this.prisma.enquiry.update({
        where: { id: q.enquiryId },
        data: { leadStatus: LeadStatus.QUOTATION_SENT },
      }).catch(() => undefined);
    }

    return {
      success: true,
      message: emailSent
        ? `Quotation ${q.quotationNumber} emailed to ${q.clientEmail} (sent by ${admin.fullName}).`
        : `Quotation ${q.quotationNumber} marked SENT (SMTP delivery failed).`,
      data: { ...updated, emailSent },
    };
  }

  async confirmQuotation(qid: string, admin: AuthenticatedUser) {
    const q = await this.prisma.quotation.findUnique({ where: { id: qid } });
    if (!q) throw new NotFoundException('Quotation not found.');
    if (!q.clientEmail?.trim()) {
      throw new BadRequestException('Client email is required to send confirmation.');
    }

    const fmt = (v: number) =>
      new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(v));

    const confirmHtml = `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:680px;margin:0 auto;background:#F8F6F2;padding:24px;">
        <div style="background:#10253A;color:#FFFFFF;padding:24px 28px;border-radius:14px 14px 0 0;border-bottom:4px solid #C6A15B;">
          <p style="margin:0;font-size:11px;letter-spacing:2.2px;text-transform:uppercase;color:#C6A15B;">Booking & Quotation Confirmed</p>
          <h1 style="margin:6px 0 4px;font-size:22px;">Confirmation · ${q.quotationNumber}</h1>
          <p style="margin:0;font-size:13px;color:#D0D7DE;">Ref: <strong>${q.referenceCode}</strong> · Destination: <strong>${q.destination || 'India'}</strong></p>
        </div>
        <div style="background:#FFFFFF;padding:24px 28px;border:1px solid #E2DDD3;">
          <p style="font-size:14px;color:#10253A;margin-top:0;">Dear <strong>${q.clientName}</strong>,</p>
          <p style="font-size:13px;color:#344054;line-height:1.6;">
            We are delighted to confirm your reservation proposal <strong>${q.quotationNumber}</strong> with <strong>Hotel Travel Mitra</strong>.
          </p>
          <div style="background:#FBF9F5;border:1px solid #E6DFD1;border-radius:10px;padding:14px 18px;margin:16px 0;font-size:13px;color:#10253A;">
            <div><strong>Check-In / Event:</strong> ${q.checkInDate || 'As agreed'}${q.checkOutDate ? ` → ${q.checkOutDate}` : ''}</div>
            <div><strong>Guests & Rooms:</strong> ${q.guestsSummary || 'As per quotation'}</div>
            <div><strong>Confirmed Grand Total:</strong> <span style="color:#B85C32;font-weight:700;">₹${fmt(q.grandTotal)}</span></div>
            <div><strong>Advance (${q.advancePercent}%):</strong> ₹${fmt(q.advanceAmount)} &nbsp;|&nbsp; <strong>Balance:</strong> ₹${fmt(q.balanceAmount)}</div>
          </div>
          ${q.bankDetails ? `<p style="font-size:12px;color:#475467;"><strong>Payment & Bank Instructions:</strong><br/>${q.bankDetails.replace(/\n/g, '<br/>')}</p>` : ''}
          <p style="font-size:12px;color:#667085;margin-bottom:0;">Confirmed by ${admin.fullName} · Hotel Travel Mitra Concierge Desk (+91 89262 56472 / +91 83390 15475)</p>
        </div>
      </div>
    `;

    const subject = `CONFIRMED: Hotel Travel Mitra Quotation ${q.quotationNumber} (Ref ${q.referenceCode})`;
    const emailSent = await this.emailService.sendEmail({
      to: q.clientEmail.trim(),
      subject,
      html: confirmHtml,
    });
    for (const adminEmail of this.emailService.getBookingAdminEmails()) {
      if (adminEmail.toLowerCase() !== q.clientEmail.trim().toLowerCase()) {
        await this.emailService.sendEmail({
          to: adminEmail,
          subject: `[Admin Copy] ${subject}`,
          html: confirmHtml,
        });
      }
    }

    const updated = await this.prisma.quotation.update({
      where: { id: q.id },
      data: { status: 'CONFIRMED', confirmedAt: new Date() },
    });

    if (q.enquiryId) {
      await this.prisma.$transaction([
        this.prisma.enquiry.update({
          where: { id: q.enquiryId },
          data: { leadStatus: LeadStatus.BOOKING_CONFIRMED },
        }),
        this.prisma.leadActivity.create({
          data: {
            enquiryId: q.enquiryId,
            staffId: admin.staffId ?? null,
            activityType: 'QUOTATION_CONFIRMED',
            summary: `Quotation ${q.quotationNumber} (₹${fmt(q.grandTotal)}) CONFIRMED & confirmation email sent by ${admin.fullName}.`,
          },
        }),
      ]).catch(() => undefined);
    }

    return {
      success: true,
      message: emailSent
        ? `Quotation ${q.quotationNumber} CONFIRMED & confirmation email sent to ${q.clientEmail}.`
        : `Quotation ${q.quotationNumber} marked CONFIRMED (SMTP delivery failed).`,
      data: { ...updated, emailSent },
    };
  }

  async updateQuotationStatus(qid: string, status: string) {
    const existing = await this.prisma.quotation.findUnique({ where: { id: qid } });
    if (!existing) throw new NotFoundException('Quotation not found.');
    const nextStatus = String(status || 'DRAFT').toUpperCase();
    const updated = await this.prisma.quotation.update({
      where: { id: qid },
      data: {
        status: nextStatus,
        ...(nextStatus === 'CONFIRMED' && !existing.confirmedAt ? { confirmedAt: new Date() } : {}),
      },
    });
    return { success: true, message: `Status updated to ${nextStatus}.`, data: updated };
  }

  async deleteQuotation(qid: string) {
    const existing = await this.prisma.quotation.findUnique({ where: { id: qid } });
    if (!existing) throw new NotFoundException('Quotation not found.');
    await this.prisma.quotation.update({
      where: { id: qid },
      data: { isDeleted: true, deletedAt: new Date() },
    });
    return { success: true, message: `Quotation ${existing.quotationNumber} moved to Recycle Bin.` };
  }

  async restoreQuotation(qid: string) {
    const existing = await this.prisma.quotation.findUnique({ where: { id: qid } });
    if (!existing) throw new NotFoundException('Quotation not found.');
    await this.prisma.quotation.update({
      where: { id: qid },
      data: { isDeleted: false, deletedAt: null },
    });
    return { success: true, message: `Quotation ${existing.quotationNumber} restored.` };
  }

  async permanentDeleteQuotation(qid: string) {
    const existing = await this.prisma.quotation.findUnique({ where: { id: qid } });
    if (!existing) throw new NotFoundException('Quotation not found.');
    await this.prisma.quotation.delete({ where: { id: qid } });
    return { success: true, message: `Quotation ${existing.quotationNumber} permanently deleted.` };
  }

  async saveQuotationPreset(body: Record<string, any>) {
    const hotelName = String(body.hotelName || '').trim();
    const roomCategory = String(body.roomCategory || '').trim() || 'Standard Room';
    const mealPlan = String(body.mealPlan || '').trim() || 'CP (Room + Breakfast)';
    const unitRate = Number(body.unitRate || 0);
    if (!hotelName || unitRate <= 0) {
      throw new BadRequestException('Hotel name and positive unit rate are required.');
    }
    const preset = await this.prisma.quotationRatePreset.upsert({
      where: { hotelName_roomCategory_mealPlan: { hotelName, roomCategory, mealPlan } },
      update: { unitRate, ...(body.hotelId ? { hotelId: String(body.hotelId) } : {}) },
      create: {
        hotelId: body.hotelId ? String(body.hotelId) : null,
        hotelName,
        roomCategory,
        mealPlan,
        unitRate,
      },
    });
    return { success: true, message: `Saved rate ₹${unitRate} for ${hotelName}.`, data: preset };
  }

  async deleteQuotationPreset(pid: string) {
    await this.prisma.quotationRatePreset.delete({ where: { id: pid } });
    return { success: true, message: 'Saved rate preset removed.' };
  }
}
