import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ApprovalStatus, OTPPurpose, RoleName } from '../../common/constants/enums';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { PrismaService } from '../../database/prisma.service';
import { EmailService } from '../../integrations/email.service';
import { toSlug } from '../../common/utils/slug.util';
import {
  LoginDto,
  RegisterCustomerDto,
  RegisterPartnerDto,
  RegisterVendorDto,
  ResendOtpDto,
  VerifyOtpDto,
} from './dto/auth.dto';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  private async ensureRole(name: RoleName) {
    return this.prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} role` },
    });
  }

  generateNumericOtp(): string {
    return randomInt(100000, 1000000).toString();
  }

  private async issueOtp(userId: string, email: string, fullName: string, purpose: OTPPurpose) {
    const expiryMinutes = this.config.get<number>('otp.expiryMinutes') ?? 10;
    const cooldownSeconds = this.config.get<number>('otp.resendCooldownSeconds') ?? 60;

    const latest = await this.prisma.oTPVerification.findFirst({
      where: { userId, purpose, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (latest) {
      const elapsedMs = Date.now() - latest.createdAt.getTime();
      if (elapsedMs < cooldownSeconds * 1000) {
        const waitSec = Math.ceil((cooldownSeconds * 1000 - elapsedMs) / 1000);
        throw new BadRequestException(`Please wait ${waitSec} seconds before requesting another OTP.`);
      }
    }

    const otp = this.generateNumericOtp();
    const codeHash = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    await this.prisma.oTPVerification.create({
      data: {
        userId,
        email: email.toLowerCase(),
        purpose,
        codeHash,
        expiresAt,
      },
    });

    await this.emailService.sendOtpEmail(email, fullName, otp, expiryMinutes);
    return { expiresAt };
  }

  private async signTokens(userId: string, email: string, role: RoleName) {
    const payload = { sub: userId, email, role };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.config.get<string>('jwt.secret'),
        expiresIn: this.config.get<string>('jwt.expiresIn'),
      }),
      this.jwtService.signAsync(payload, {
        secret: this.config.get<string>('jwt.refreshSecret'),
        expiresIn: this.config.get<string>('jwt.refreshExpiresIn'),
      }),
    ]);

    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash },
    });

    return { accessToken, refreshToken };
  }

  async registerCustomer(dto: RegisterCustomerDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const role = await this.ensureRole(RoleName.CUSTOMER);
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          phone: dto.phone,
          fullName: dto.fullName.trim(),
          passwordHash,
          roleId: role.id,
          isEmailVerified: false,
        },
      });
      await tx.customer.create({
        data: {
          userId: created.id,
          city: dto.city,
          state: dto.state,
        },
      });
      return created;
    });

    const { expiresAt } = await this.issueOtp(user.id, email, user.fullName, OTPPurpose.EMAIL_VERIFICATION);

    return {
      success: true,
      message: 'Account created. Please verify the 6-digit OTP sent to your email.',
      email,
      otpExpiresAt: expiresAt,
    };
  }

  async registerPartner(dto: RegisterPartnerDto) {
    if (dto.password !== dto.confirmPassword) {
      throw new BadRequestException('Passwords do not match.');
    }
    if (!dto.declaredTerms) {
      throw new BadRequestException('You must accept the business declaration to register.');
    }

    const email = dto.businessEmail.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('A partner account with this email already exists.');
    }

    const role = await this.ensureRole(RoleName.HOTEL_PARTNER);
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          phone: dto.mobileNumber,
          fullName: dto.fullName.trim(),
          passwordHash,
          roleId: role.id,
          isEmailVerified: false,
        },
      });

      await tx.hotelPartner.create({
        data: {
          userId: created.id,
          businessName: dto.businessName.trim(),
          businessType: dto.businessType,
          businessEmail: email,
          mobileNumber: dto.mobileNumber,
          businessAddress: dto.businessAddress,
          city: dto.city,
          state: dto.state,
          pinCode: dto.pinCode,
          country: dto.country,
          gstNumber: dto.gstNumber || null,
          panNumber: dto.panNumber || null,
          website: dto.website || null,
          declaredTerms: dto.declaredTerms,
          approvalStatus: ApprovalStatus.PENDING_APPROVAL,
        },
      });

      await tx.auditLog.create({
        data: {
          userId: created.id,
          action: 'PARTNER_REGISTERED',
          entity: 'HotelPartner',
          metadata: JSON.stringify({ businessName: dto.businessName, city: dto.city, state: dto.state }),
        },
      });

      return created;
    });

    const { expiresAt } = await this.issueOtp(user.id, email, user.fullName, OTPPurpose.EMAIL_VERIFICATION);

    return {
      success: true,
      message: 'Registration received. Verify the OTP sent to your business email. Account approval follows verification.',
      email,
      otpExpiresAt: expiresAt,
      approvalStatus: ApprovalStatus.PENDING_APPROVAL,
    };
  }

  async registerVendor(dto: RegisterVendorDto) {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const role = await this.ensureRole(RoleName.WEDDING_VENDOR);
    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const slug = `${toSlug(dto.businessName)}-${Date.now().toString(36)}`;

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          phone: dto.phone,
          fullName: dto.fullName.trim(),
          passwordHash,
          roleId: role.id,
          isEmailVerified: false,
        },
      });

      await tx.vendor.create({
        data: {
          userId: created.id,
          businessName: dto.businessName.trim(),
          slug,
          category: dto.category,
          description: dto.description || `${dto.businessName} — ${dto.category}`,
          baseCity: dto.baseCity,
          state: dto.state,
          serviceLocations: JSON.stringify([dto.baseCity]),
          contactEmail: email,
          contactPhone: dto.phone,
          approvalStatus: ApprovalStatus.PENDING_APPROVAL,
        },
      });
      return created;
    });

    const { expiresAt } = await this.issueOtp(user.id, email, user.fullName, OTPPurpose.EMAIL_VERIFICATION);

    return {
      success: true,
      message: 'Vendor registration received. Please verify the 6-digit OTP sent to your email.',
      email,
      otpExpiresAt: expiresAt,
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const email = dto.email.toLowerCase().trim();
    const purpose = dto.purpose ?? OTPPurpose.EMAIL_VERIFICATION;

    const record = await this.prisma.oTPVerification.findFirst({
      where: { email, purpose, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      throw new BadRequestException('No active verification code found. Please request a new OTP.');
    }

    if (record.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('OTP has expired. Please request a new code.');
    }

    if (record.attempts >= 5) {
      throw new BadRequestException('Maximum verification attempts exceeded. Please request a new OTP.');
    }

    const valid = await bcrypt.compare(dto.otp, record.codeHash);
    if (!valid) {
      await this.prisma.oTPVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid verification code.');
    }

    await this.prisma.$transaction([
      this.prisma.oTPVerification.update({
        where: { id: record.id },
        data: { consumedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { isEmailVerified: true },
      }),
    ]);

    return {
      success: true,
      message: 'Email verified successfully. You may now sign in.',
    };
  }

  async resendOtp(dto: ResendOtpDto) {
    const email = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Do not reveal account existence
      return { success: true, message: 'If an account exists, a new OTP has been dispatched.' };
    }
    const { expiresAt } = await this.issueOtp(
      user.id,
      email,
      user.fullName,
      dto.purpose ?? OTPPurpose.EMAIL_VERIFICATION,
    );
    return {
      success: true,
      message: 'A new verification code has been sent to your email.',
      otpExpiresAt: expiresAt,
    };
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        role: true,
        hotelPartner: { select: { id: true, businessName: true, approvalStatus: true } },
        customer: { select: { id: true } },
        staff: { select: { id: true, designation: true, department: true } },
        vendorProfile: { select: { id: true, businessName: true, approvalStatus: true } },
      },
    });

    if (!user || !user.isActive || user.deletedAt) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const passwordMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatch) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (!user.isEmailVerified) {
      throw new UnauthorizedException('Please verify your email address with the OTP before signing in.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokens = await this.signTokens(user.id, user.email, user.role.name as RoleName);

    return {
      success: true,
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role.name,
        avatarUrl: user.avatarUrl,
        isEmailVerified: user.isEmailVerified,
        hotelPartner: user.hotelPartner,
        vendorProfile: user.vendorProfile,
        staff: user.staff,
      },
    };
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string; email: string; role: RoleName }>(
        refreshToken,
        { secret: this.config.get<string>('jwt.refreshSecret') },
      );

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: { role: true },
      });

      if (!user || !user.refreshTokenHash || !user.isActive) {
        throw new UnauthorizedException('Invalid refresh session.');
      }

      const valid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
      if (!valid) {
        throw new UnauthorizedException('Refresh token revoked.');
      }

      const tokens = await this.signTokens(user.id, user.email, user.role.name as RoleName);
      return { success: true, ...tokens };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }
  }

  async logout(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash: null },
    });
    return { success: true, message: 'Signed out successfully.' };
  }

  async sendLoginOtp(emailInput: string) {
    const email = emailInput.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive || user.deletedAt) {
      throw new UnauthorizedException('No active account found with this email address.');
    }

    const { expiresAt } = await this.issueOtp(
      user.id,
      email,
      user.fullName,
      OTPPurpose.LOGIN_2FA,
    );

    return {
      success: true,
      message: 'A 6-digit login OTP has been sent to your email address.',
      email,
      otpExpiresAt: expiresAt,
    };
  }

  async verifyLoginOtp(emailInput: string, otp: string) {
    const email = emailInput.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        role: true,
        hotelPartner: { select: { id: true, businessName: true, approvalStatus: true } },
        customer: { select: { id: true } },
        staff: { select: { id: true, designation: true, department: true } },
        vendorProfile: { select: { id: true, businessName: true, approvalStatus: true } },
      },
    });

    if (!user || !user.isActive || user.deletedAt) {
      throw new UnauthorizedException('Invalid email or OTP.');
    }

    const record = await this.prisma.oTPVerification.findFirst({
      where: { email, purpose: OTPPurpose.LOGIN_2FA, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      throw new BadRequestException('No active login OTP found. Please request a new code.');
    }
    if (record.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('OTP has expired. Please request a new code.');
    }
    if (record.attempts >= 5) {
      throw new BadRequestException('Too many invalid attempts. Please request a new OTP.');
    }

    const valid = await bcrypt.compare(otp, record.codeHash);
    if (!valid) {
      await this.prisma.oTPVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid verification code.');
    }

    await this.prisma.$transaction([
      this.prisma.oTPVerification.update({
        where: { id: record.id },
        data: { consumedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { isEmailVerified: true, lastLoginAt: new Date() },
      }),
    ]);

    const tokens = await this.signTokens(user.id, user.email, user.role.name as RoleName);

    return {
      success: true,
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        role: user.role.name,
        avatarUrl: user.avatarUrl,
        isEmailVerified: true,
        hotelPartner: user.hotelPartner,
        vendorProfile: user.vendorProfile,
        staff: user.staff,
      },
    };
  }

  async getMe(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        isEmailVerified: true,
        avatarUrl: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { name: true } },
        customer: { select: { id: true, city: true, state: true } },
        hotelPartner: {
          select: { id: true, businessName: true, approvalStatus: true, city: true, state: true, commissionRate: true },
        },
        staff: { select: { id: true, employeeCode: true, department: true, designation: true } },
        vendorProfile: { select: { id: true, businessName: true, category: true, approvalStatus: true } },
      },
    });
    if (!user) throw new UnauthorizedException('User not found.');
    return { success: true, user: { ...user, role: user.role.name } };
  }

  async forgotPassword(emailInput: string) {
    const email = emailInput.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive || user.deletedAt) {
      return {
        success: true,
        message: 'If an account exists with this email, a password reset OTP has been sent.',
      };
    }

    const { expiresAt } = await this.issueOtp(
      user.id,
      email,
      user.fullName,
      OTPPurpose.PASSWORD_RESET,
    );

    return {
      success: true,
      message: 'A 6-digit password reset OTP has been sent to your email.',
      email,
      otpExpiresAt: expiresAt,
    };
  }

  async resetPassword(emailInput: string, otp: string, newPassword: string) {
    const email = emailInput.toLowerCase().trim();
    if (!newPassword || newPassword.length < 8) {
      throw new BadRequestException('New password must be at least 8 characters.');
    }

    const record = await this.prisma.oTPVerification.findFirst({
      where: { email, purpose: OTPPurpose.PASSWORD_RESET, consumedAt: null },
      orderBy: { createdAt: 'desc' },
    });

    if (!record) {
      throw new BadRequestException('No active password reset OTP found. Please request a new code.');
    }
    if (record.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException('OTP has expired. Please request a new code.');
    }
    if (record.attempts >= 5) {
      throw new BadRequestException('Maximum attempts exceeded. Please request a new OTP.');
    }

    const valid = await bcrypt.compare(otp, record.codeHash);
    if (!valid) {
      await this.prisma.oTPVerification.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid verification code.');
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await this.prisma.$transaction([
      this.prisma.oTPVerification.update({
        where: { id: record.id },
        data: { consumedAt: new Date() },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash, refreshTokenHash: null, isEmailVerified: true },
      }),
    ]);

    return {
      success: true,
      message: 'Password reset successfully. You can now sign in with your new password.',
    };
  }

  async updateProfile(
    userId: string,
    body: { fullName?: string; phone?: string; city?: string; state?: string },
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { customer: true },
    });
    if (!user) throw new UnauthorizedException('User not found.');

    const updated = await this.prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id: userId },
        data: {
          ...(body.fullName?.trim() ? { fullName: body.fullName.trim() } : {}),
          ...(body.phone !== undefined ? { phone: body.phone.trim() } : {}),
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          isEmailVerified: true,
          role: { select: { name: true } },
        },
      });

      if (user.customer) {
        await tx.customer.update({
          where: { id: user.customer.id },
          data: {
            ...(body.city !== undefined ? { city: body.city.trim() } : {}),
            ...(body.state !== undefined ? { state: body.state.trim() } : {}),
          },
        });
      }
      return u;
    });

    return {
      success: true,
      message: 'Profile details updated successfully.',
      user: { ...updated, role: updated.role.name },
    };
  }

  async updateAvatar(userId: string, avatarUrl: string | null) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        isEmailVerified: true,
        role: { select: { name: true } },
      },
    });
    return {
      success: true,
      message: avatarUrl ? 'Photo / logo updated successfully.' : 'Photo removed.',
      user: { ...updated, role: updated.role.name },
    };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string) {
    if (!newPassword || newPassword.length < 8) {
      throw new BadRequestException('New password must be at least 8 characters.');
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('User not found.');

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      throw new BadRequestException('Current password is incorrect.');
    }

    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash, refreshTokenHash: null },
    });

    return {
      success: true,
      message: 'Password changed successfully.',
    };
  }
}
