import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private readonly config: ConfigService) {
    const host = this.config.get<string>('smtp.host');
    const user = this.config.get<string>('smtp.user');
    const pass = (this.config.get<string>('smtp.pass') || '').replace(/\s+/g, '');

    if (
      host &&
      user &&
      pass &&
      host !== 'smtp.example.com' &&
      !user.includes('YOUR_GMAIL')
    ) {
      this.transporter = nodemailer.createTransport({
        host,
        port: this.config.get<number>('smtp.port'),
        secure: this.config.get<boolean>('smtp.secure'),
        auth: { user, pass },
      });
      this.logger.log(`SMTP email transport configured for ${host} (${user}).`);
    } else {
      this.logger.warn(
        'SMTP sender email not set yet (set SMTP_USER in backend/.env); OTPs will be logged in development mode.',
      );
    }
  }

  async sendEmail(payload: EmailPayload): Promise<boolean> {
    const from = this.config.get<string>('smtp.from');
    if (!this.transporter) {
      this.logger.log(`[DEV EMAIL] To: ${payload.to} | Subject: ${payload.subject}`);
      return true;
    }
    try {
      await this.transporter.sendMail({
        from,
        to: payload.to,
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      });
      return true;
    } catch (err) {
      this.logger.error(`Failed to send email to ${payload.to}: ${(err as Error).message}`);
      return false;
    }
  }

  async sendOtpEmail(to: string, fullName: string, otp: string, expiryMinutes: number): Promise<boolean> {
    if (!this.transporter) {
      this.logger.warn(`[DEV OTP] ${to} -> ${otp} (expires in ${expiryMinutes}m)`);
    }
    const subject = `${otp} is your Travel Mitra verification code`;
    const html = `
      <div style="font-family: Georgia, serif; background:#F7F4EC; padding:32px; color:#252B29;">
        <div style="max-width:520px; margin:0 auto; background:#FFFFFF; border:1px solid #E5DFD2; padding:32px;">
          <h1 style="color:#173E35; font-size:24px; margin:0 0 8px;">Travel Mitra</h1>
          <p style="color:#858B87; font-size:13px; margin:0 0 24px;">Luxury Stays &amp; Destination Weddings</p>
          <p style="font-family: Arial, sans-serif; font-size:15px;">Hello ${fullName},</p>
          <p style="font-family: Arial, sans-serif; font-size:14px; line-height:1.6;">
            Use the one-time verification code below to verify your email address. This code expires in <strong>${expiryMinutes} minutes</strong>.
          </p>
          <div style="margin:24px 0; padding:16px; background:#F7F4EC; border-left:4px solid #D6B77A; text-align:center;">
            <span style="font-family: monospace; font-size:28px; letter-spacing:8px; color:#173E35; font-weight:bold;">${otp}</span>
          </div>
          <p style="font-family: Arial, sans-serif; font-size:12px; color:#858B87;">
            If you did not request this code, please ignore this email. Never share your OTP with anyone.
          </p>
        </div>
      </div>
    `;
    return this.sendEmail({ to, subject, html, text: `Your Travel Mitra verification code is ${otp}. Expires in ${expiryMinutes} minutes.` });
  }

  async sendEnquiryAcknowledgement(
    to: string,
    contactName: string,
    referenceCode: string,
    enquiryType: string,
    details?: {
      hotelName?: string | null;
      destinationText?: string | null;
      checkInDate?: string | null;
      checkOutDate?: string | null;
      adults?: number | null;
      roomsRequested?: number | null;
      contactPhone?: string | null;
      specialRequirements?: string | null;
    },
  ): Promise<boolean> {
    const subject = `Booking Enquiry Received — ${referenceCode} | Hotel Travel Mitra`;
    const html = `
      <div style="font-family: Arial, sans-serif; background:#F7F4EC; padding:28px; color:#252B29;">
        <div style="max-width:580px; margin:0 auto; background:#FFFFFF; border:1px solid #E5DFD2; border-top:4px solid #C6A15B; padding:28px;">
          <h2 style="font-family: Georgia, serif; color:#142C3E; margin:0 0 6px;">Hotel Travel Mitra</h2>
          <p style="color:#858B87; font-size:12px; margin:0 0 20px;">Ref: <strong>${referenceCode}</strong> · ${enquiryType}</p>
          <p>Dear ${contactName},</p>
          <p style="font-size:14px; line-height:1.6;">
            Thank you for submitting your <strong>${enquiryType}</strong> enquiry with Hotel Travel Mitra.
            Our hospitality desk is checking live availability and negotiating the best tariff with the property.
            You will receive a tailored quotation shortly.
          </p>
          ${
            details?.hotelName || details?.destinationText
              ? `<p style="font-size:13px; background:#FAF8F4; padding:12px; border-left:3px solid #087E83;">
                  <strong>Property / Destination:</strong> ${details.hotelName || details.destinationText}<br/>
                  ${details.checkInDate ? `<strong>Check-In:</strong> ${details.checkInDate} · <strong>Check-Out:</strong> ${details.checkOutDate || ''}<br/>` : ''}
                  ${details.adults ? `<strong>Guests:</strong> ${details.adults} · <strong>Rooms:</strong> ${details.roomsRequested || 1}` : ''}
                </p>`
              : ''
          }
          <p style="font-size:12px; color:#142C3E; margin-top:16px;">
            Need urgent assistance? Call <strong>+91 89262 56472</strong> / <strong>+91 83390 15475</strong> or reply to <strong>hoteltravelmitra@gmail.com</strong>.
          </p>
          <p style="font-size:12px; color:#858B87; margin-top:12px;">
            Note: No reservation is confirmed until availability is verified and confirmed in writing.
          </p>
        </div>
      </div>
    `;

    const adminEmails = this.getBookingAdminEmails();
    const adminHtml = `
      <div style="font-family: Arial, sans-serif; background:#F4F6F8; padding:24px; color:#1F2933;">
        <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #D9E2EC; border-top:4px solid #087E83; padding:26px;">
          <h2 style="margin:0 0 4px; color:#142C3E;">New ${enquiryType} Booking Enquiry</h2>
          <p style="margin:0 0 16px; color:#627D98; font-size:12px;">Reference: <strong>${referenceCode}</strong></p>
          <table style="width:100%; border-collapse:collapse; font-size:13px;">
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98; width:150px;">Guest Name</td><td style="padding:7px 10px; border-bottom:1px solid #EEE; font-weight:bold;">${contactName}</td></tr>
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Guest Email</td><td style="padding:7px 10px; border-bottom:1px solid #EEE;">${to}</td></tr>
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Mobile Number</td><td style="padding:7px 10px; border-bottom:1px solid #EEE; font-weight:bold;">${details?.contactPhone || '—'}</td></tr>
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Property / City</td><td style="padding:7px 10px; border-bottom:1px solid #EEE; font-weight:bold;">${details?.hotelName || details?.destinationText || '—'}</td></tr>
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Dates</td><td style="padding:7px 10px; border-bottom:1px solid #EEE;">${details?.checkInDate || '—'} → ${details?.checkOutDate || '—'}</td></tr>
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Guests / Rooms</td><td style="padding:7px 10px; border-bottom:1px solid #EEE;">${details?.adults || 2} Guests · ${details?.roomsRequested || 1} Room(s)</td></tr>
            ${details?.specialRequirements ? `<tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Notes</td><td style="padding:7px 10px; border-bottom:1px solid #EEE;">${details.specialRequirements}</td></tr>` : ''}
          </table>
        </div>
      </div>
    `;

    await Promise.all([
      this.sendEmail({
        to,
        subject,
        html,
        text: `Thank you ${contactName}. Your Hotel Travel Mitra ${enquiryType} enquiry (${referenceCode}) has been received. Call +91 89262 56472 / +91 83390 15475 for urgent help.`,
      }),
      ...adminEmails.map((adminTo) =>
        this.sendEmail({
          to: adminTo,
          subject: `[NEW BOOKING ENQUIRY] ${referenceCode} — ${details?.hotelName || details?.destinationText || enquiryType} (${contactName})`,
          html: adminHtml,
          text: `New ${enquiryType} enquiry ${referenceCode} from ${contactName} (${to}, ${details?.contactPhone || ''}) for ${details?.hotelName || details?.destinationText || ''}.`,
        }),
      ),
    ]);
    return true;
  }

  getBookingAdminEmails(): string[] {
    const raw =
      process.env.ADMIN_NOTIFICATION_EMAILS ||
      'analyticspabitratech@gmail.com,hoteltravelmitra@gmail.com';
    const set = new Set(
      raw
        .split(',')
        .map((e) => e.trim())
        .filter(Boolean),
    );
    const smtpUser = this.config.get<string>('smtp.user');
    if (smtpUser && !smtpUser.includes('YOUR_GMAIL')) set.add(smtpUser);
    return Array.from(set);
  }

  getAdminSupportEmail(): string | null {
    const list = this.getBookingAdminEmails();
    return list.length > 0 ? list.join(', ') : null;
  }

  async sendSupportTicketEmails(params: {
    desk: 'USER' | 'PARTNER';
    referenceCode: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    category: string;
    priority: string;
    subject: string;
    message: string;
    businessName?: string | null;
    hotelName?: string | null;
  }): Promise<{ adminSent: boolean; requesterSent: boolean }> {
    const isPartner = params.desk === 'PARTNER';
    const deskLabel = isPartner ? 'Partner & Business Owner Support Desk' : 'Guest & Customer Support Desk';
    const accent = isPartner ? '#087E83' : '#C66734';
    const sla = isPartner ? 'within 4 business hours (priority partner SLA)' : 'within 24 hours';
    const adminEmail = this.getAdminSupportEmail();

    const safeMessage = (params.message || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>');

    const requesterHtml = `
      <div style="font-family: Arial, sans-serif; background:#F7F4EC; padding:28px; color:#252B29;">
        <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #E5DFD2; border-top:4px solid ${accent}; padding:28px;">
          <h2 style="font-family: Georgia, serif; color:#142C3E; margin:0 0 4px;">Travel Mitra — ${deskLabel}</h2>
          <p style="color:#858B87; font-size:12px; margin:0 0 20px;">Ticket Reference: <strong>${params.referenceCode}</strong></p>
          <p style="font-size:14px;">Dear <strong>${params.contactName}</strong>,</p>
          <p style="font-size:14px; line-height:1.6;">
            We have received your support request and our dedicated ${isPartner ? 'partner operations team' : 'guest concierge team'} is reviewing it.
            You can expect a response ${sla}.
          </p>
          <table style="width:100%; border-collapse:collapse; margin:18px 0; font-size:13px; background:#FAF8F4; border:1px solid #E5DFD2;">
            <tr><td style="padding:8px 12px; color:#858B87; width:150px;">Ticket ID</td><td style="padding:8px 12px; font-weight:bold; color:#142C3E;">${params.referenceCode}</td></tr>
            <tr><td style="padding:8px 12px; color:#858B87;">Support Desk</td><td style="padding:8px 12px; font-weight:bold;">${deskLabel}</td></tr>
            <tr><td style="padding:8px 12px; color:#858B87;">Category</td><td style="padding:8px 12px;">${params.category}</td></tr>
            <tr><td style="padding:8px 12px; color:#858B87;">Priority</td><td style="padding:8px 12px; font-weight:bold;">${params.priority}</td></tr>
            ${params.businessName ? `<tr><td style="padding:8px 12px; color:#858B87;">Business Name</td><td style="padding:8px 12px; font-weight:bold;">${params.businessName}</td></tr>` : ''}
            ${params.hotelName ? `<tr><td style="padding:8px 12px; color:#858B87;">Property</td><td style="padding:8px 12px;">${params.hotelName}</td></tr>` : ''}
            <tr><td style="padding:8px 12px; color:#858B87;">Subject</td><td style="padding:8px 12px; font-weight:bold;">${params.subject}</td></tr>
          </table>
          <div style="background:#FFFFFF; border-left:3px solid ${accent}; padding:12px 16px; font-size:13px; line-height:1.6; color:#252B29;">
            <strong style="display:block; margin-bottom:4px; color:#142C3E;">Your Message:</strong>
            ${safeMessage}
          </div>
          <p style="font-size:12px; color:#858B87; margin-top:22px;">
            Please quote <strong>${params.referenceCode}</strong> in any follow-up email. — Team Travel Mitra
          </p>
        </div>
      </div>
    `;

    const adminHtml = `
      <div style="font-family: Arial, sans-serif; background:#F4F6F8; padding:24px; color:#1F2933;">
        <div style="max-width:620px; margin:0 auto; background:#FFFFFF; border:1px solid #D9E2EC; border-top:4px solid ${accent}; padding:26px;">
          <h2 style="margin:0 0 4px; color:#142C3E;">New ${isPartner ? 'PARTNER' : 'USER'} Support Ticket</h2>
          <p style="margin:0 0 18px; color:#627D98; font-size:12px;">Ref: <strong>${params.referenceCode}</strong> · Desk: ${deskLabel}</p>
          <table style="width:100%; border-collapse:collapse; font-size:13px; margin-bottom:18px;">
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98; width:160px;">Requester Name</td><td style="padding:7px 10px; border-bottom:1px solid #EEE; font-weight:bold;">${params.contactName}</td></tr>
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Requester Email</td><td style="padding:7px 10px; border-bottom:1px solid #EEE;">${params.contactEmail}</td></tr>
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Mobile Number</td><td style="padding:7px 10px; border-bottom:1px solid #EEE;">${params.contactPhone}</td></tr>
            ${params.businessName ? `<tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Business Name</td><td style="padding:7px 10px; border-bottom:1px solid #EEE; font-weight:bold;">${params.businessName}</td></tr>` : ''}
            ${params.hotelName ? `<tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Property</td><td style="padding:7px 10px; border-bottom:1px solid #EEE;">${params.hotelName}</td></tr>` : ''}
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Category</td><td style="padding:7px 10px; border-bottom:1px solid #EEE;">${params.category}</td></tr>
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Priority</td><td style="padding:7px 10px; border-bottom:1px solid #EEE; font-weight:bold; color:${params.priority === 'URGENT' || params.priority === 'HIGH' ? '#C0392B' : '#142C3E'};">${params.priority}</td></tr>
            <tr><td style="padding:7px 10px; border-bottom:1px solid #EEE; color:#627D98;">Subject</td><td style="padding:7px 10px; border-bottom:1px solid #EEE; font-weight:bold;">${params.subject}</td></tr>
          </table>
          <div style="background:#FAF8F4; border-left:3px solid ${accent}; padding:12px 16px; font-size:13px; line-height:1.6;">
            ${safeMessage}
          </div>
          <p style="font-size:12px; color:#627D98; margin-top:18px;">
            Open the Admin Panel → <strong>${isPartner ? 'Partner Support' : 'User Support'}</strong> tab to respond directly.
          </p>
        </div>
      </div>
    `;

    const [requesterSent, adminSent] = await Promise.all([
      this.sendEmail({
        to: params.contactEmail,
        subject: `[${params.referenceCode}] Support Request Received — ${params.subject}`,
        html: requesterHtml,
      }),
      adminEmail
        ? this.sendEmail({
            to: adminEmail,
            subject: `[${isPartner ? 'PARTNER SUPPORT' : 'USER SUPPORT'} · ${params.priority}] ${params.referenceCode} — ${params.subject}`,
            html: adminHtml,
          })
        : Promise.resolve(false),
    ]);

    return { adminSent, requesterSent };
  }

  async sendSupportAdminReply(params: {
    to: string;
    contactName: string;
    referenceCode: string;
    desk: 'USER' | 'PARTNER';
    replyMessage: string;
    adminName: string;
    status?: string;
  }): Promise<boolean> {
    const isPartner = params.desk === 'PARTNER';
    const safeReply = (params.replyMessage || '').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>');
    const html = `
      <div style="font-family: Arial, sans-serif; background:#F7F4EC; padding:28px; color:#252B29;">
        <div style="max-width:600px; margin:0 auto; background:#FFFFFF; border:1px solid #E5DFD2; border-top:4px solid ${isPartner ? '#087E83' : '#C66734'}; padding:28px;">
          <h2 style="font-family: Georgia, serif; color:#142C3E; margin:0 0 4px;">Travel Mitra Support Response</h2>
          <p style="color:#858B87; font-size:12px; margin:0 0 18px;">Ticket: <strong>${params.referenceCode}</strong>${params.status ? ` · Status: <strong>${params.status}</strong>` : ''}</p>
          <p style="font-size:14px;">Dear <strong>${params.contactName}</strong>,</p>
          <p style="font-size:14px; line-height:1.6;">Our ${isPartner ? 'Partner Support Team' : 'Guest Concierge Team'} (${params.adminName}) has responded to your ticket:</p>
          <div style="background:#FAF8F4; border-left:3px solid ${isPartner ? '#087E83' : '#C66734'}; padding:14px 16px; margin:16px 0; font-size:14px; line-height:1.6;">
            ${safeReply}
          </div>
          <p style="font-size:12px; color:#858B87;">— ${params.adminName}, Travel Mitra ${isPartner ? 'Partner Support' : 'Customer Concierge'}</p>
        </div>
      </div>
    `;
    return this.sendEmail({
      to: params.to,
      subject: `Re: [${params.referenceCode}] Update from Travel Mitra Support`,
      html,
    });
  }
}
