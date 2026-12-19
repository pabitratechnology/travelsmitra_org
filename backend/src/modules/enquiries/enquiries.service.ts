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
      cancellationPolicy?: string;
      termsAndConditions?: string;
      paymentNotes?: string;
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
          <p style="margin:0;font-size:13px;color:#D0D7DE;">Quotation No: <strong>${quotationNumber}</strong> &nbsp;|&nbsp; Ref: <strong>${existing.referenceCode}</strong>${body.validUntil ? ` &nbsp;|&nbsp; Valid Until: <strong>${body.validUntil}</strong>` : ''}</p>
        </div>
        <div style="background:#FFFFFF;padding:24px 28px;border:1px solid #E2DDD3;border-top:none;">
          <table style="width:100%;border-collapse:collapse;margin-bottom:18px;background:#FBF9F5;border:1px solid #ECE6DC;border-radius:8px;">
            <tr>
              <td style="padding:12px 16px;font-size:13px;color:#344054;vertical-align:top;">
                <strong style="color:#10253A;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Prepared For</strong><br/>
                <span style="font-size:15px;font-weight:700;color:#10253A;">${body.clientName || existing.contactName}</span><br/>
                ${recipientEmail}<br/>
                ${body.clientPhone || existing.contactPhone || ''}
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

          <table style="width:100%;border-collapse:collapse;margin-bottom:22px;">
            <tr>
              <td style="width:55%;vertical-align:top;padding-right:16px;font-size:12px;color:#475467;">
                ${body.paymentNotes ? `<p style="margin:0 0 8px;"><strong>Payment Notes:</strong><br/>${body.paymentNotes.replace(/\n/g, '<br/>')}</p>` : ''}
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

    const emailSubject = `Hotel Travel Mitra Quotation ${quotationNumber} (Ref ${existing.referenceCode})`;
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

    return {
      success: true,
      message: emailSent
        ? `Quotation ${quotationNumber} emailed to ${recipientEmail} and lead marked as QUOTATION_SENT.`
        : `Quotation ${quotationNumber} saved & lead marked as QUOTATION_SENT (SMTP could not deliver).`,
      data: { ...updated, emailSent, quotationNumber },
    };
  }
}
