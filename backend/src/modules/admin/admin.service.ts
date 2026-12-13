import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { ApprovalStatus, BookingStatus, EnquiryType, RoleName, SettlementStatus } from '../../common/constants/enums';
import { toSlug } from '../../common/utils/slug.util';
import { AuthenticatedUser } from '../../decorators/current-user.decorator';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview() {
    const [
      totalCustomers,
      totalPartners,
      pendingPartners,
      totalHotels,
      pendingHotels,
      totalRooms,
      totalBookings,
      totalEnquiries,
      weddingEnquiries,
      totalReviews,
      totalVenues,
      totalBanquets,
      totalVendors,
      financials,
    ] = await Promise.all([
      this.prisma.customer.count(),
      this.prisma.hotelPartner.count({ where: { deletedAt: null } }),
      this.prisma.hotelPartner.count({ where: { approvalStatus: ApprovalStatus.PENDING_APPROVAL, deletedAt: null } }),
      this.prisma.hotel.count({ where: { deletedAt: null } }),
      this.prisma.hotel.count({ where: { approvalStatus: ApprovalStatus.PENDING_APPROVAL, deletedAt: null } }),
      this.prisma.roomType.count({ where: { isActive: true } }),
      this.prisma.booking.count(),
      this.prisma.enquiry.count(),
      this.prisma.enquiry.count({ where: { type: EnquiryType.WEDDING } }),
      this.prisma.review.count(),
      this.prisma.weddingVenue.count(),
      this.prisma.banquet.count(),
      this.prisma.vendor.count(),
      this.prisma.booking.aggregate({
        where: { status: { in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN, BookingStatus.COMPLETED] } },
        _sum: { totalAmount: true, commissionAmount: true },
      }),
    ]);

    return {
      success: true,
      data: {
        totalCustomers,
        totalPartners,
        pendingApprovals: pendingPartners + pendingHotels,
        pendingPartners,
        pendingHotels,
        totalHotels,
        totalRooms,
        totalBookings,
        totalEnquiries,
        weddingEnquiries,
        totalReviews,
        totalVenues,
        totalBanquets,
        totalVendors,
        totalRevenue: Number(financials._sum.totalAmount ?? 0),
        commissionRevenue: Number(financials._sum.commissionAmount ?? 0),
      },
    };
  }

  async listAllHotels() {
    const items = await this.prisma.hotel.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        destination: { select: { name: true, state: true } },
        partner: { select: { businessName: true } },
        images: { take: 3, orderBy: { isCover: 'desc' } },
        roomTypes: { orderBy: { weekdayPrice: 'asc' } },
        _count: { select: { roomTypes: true, enquiries: true, bookings: true, reviews: true, images: true } },
      },
    });
    return { success: true, data: items };
  }

  async getAnalytics() {
    const [enquiries, hotels, bookings] = await Promise.all([
      this.prisma.enquiry.findMany({ select: { type: true, leadStatus: true, destinationText: true, createdAt: true } }),
      this.prisma.hotel.findMany({ where: { deletedAt: null }, select: { city: true, category: true, approvalStatus: true } }),
      this.prisma.booking.findMany({ select: { status: true, totalAmount: true, commissionAmount: true } }),
    ]);

    const countBy = (arr: string[]) =>
      arr.reduce<Record<string, number>>((acc, key) => {
        const k = key || 'OTHER';
        acc[k] = (acc[k] || 0) + 1;
        return acc;
      }, {});

    return {
      success: true,
      data: {
        totalEnquiries: enquiries.length,
        enquiriesByType: countBy(enquiries.map((e) => e.type)),
        enquiriesByStatus: countBy(enquiries.map((e) => e.leadStatus)),
        hotelsByCity: countBy(hotels.map((h) => h.city)),
        hotelsByCategory: countBy(hotels.map((h) => h.category)),
        hotelsByApproval: countBy(hotels.map((h) => h.approvalStatus)),
        bookingsByStatus: countBy(bookings.map((b) => b.status)),
        grossBookingValue: bookings.reduce((s, b) => s + Number(b.totalAmount || 0), 0),
        totalCommission: bookings.reduce((s, b) => s + Number(b.commissionAmount || 0), 0),
      },
    };
  }

  async listAllBookings() {
    const items = await this.prisma.booking.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        hotel: { select: { name: true, city: true } },
        roomType: { select: { name: true } },
        customer: { select: { user: { select: { fullName: true, email: true, phone: true } } } },
        commission: true,
      },
    });
    return { success: true, data: items };
  }

  async listWeddingsAndEvents() {
    const [venues, banquets, planners, vendors] = await Promise.all([
      this.prisma.weddingVenue.findMany({
        orderBy: { createdAt: 'desc' },
        include: { destination: { select: { name: true, state: true } } },
      }),
      this.prisma.banquet.findMany({ orderBy: { createdAt: 'desc' } }),
      this.prisma.weddingPlanner.findMany({ orderBy: { createdAt: 'desc' } }),
      this.prisma.vendor.findMany({ orderBy: { createdAt: 'desc' } }),
    ]);
    return { success: true, data: { venues, banquets, planners, vendors } };
  }

  async updateVendorStatus(id: string, status: ApprovalStatus) {
    const updated = await this.prisma.vendor.update({
      where: { id },
      data: { approvalStatus: status },
    });
    return { success: true, data: updated };
  }

  async listUsers() {
    const items = await this.prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        avatarUrl: true,
        isEmailVerified: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { name: true } },
        customer: {
          select: {
            _count: { select: { bookings: true } },
          },
        },
        hotelPartner: {
          select: {
            id: true,
            businessName: true,
            businessType: true,
            approvalStatus: true,
            city: true,
            state: true,
            gstNumber: true,
            _count: { select: { hotels: true } },
          },
        },
        vendorProfile: {
          select: {
            id: true,
            businessName: true,
            category: true,
            approvalStatus: true,
            baseCity: true,
          },
        },
      },
    });
    return {
      success: true,
      data: items.map((u) => ({
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        phone: u.phone,
        avatarUrl: u.avatarUrl,
        isEmailVerified: u.isEmailVerified,
        isActive: u.isActive,
        lastLoginAt: u.lastLoginAt,
        createdAt: u.createdAt,
        role: u.role.name,
        bookingCount: u.customer?._count?.bookings ?? 0,
        partnerId: u.hotelPartner?.id ?? null,
        businessName: u.hotelPartner?.businessName ?? u.vendorProfile?.businessName ?? null,
        businessType: u.hotelPartner?.businessType ?? u.vendorProfile?.category ?? null,
        partnerCity: u.hotelPartner?.city ?? u.vendorProfile?.baseCity ?? null,
        partnerStatus: u.hotelPartner?.approvalStatus ?? u.vendorProfile?.approvalStatus ?? null,
        hotelCount: u.hotelPartner?._count?.hotels ?? 0,
      })),
    };
  }

  async getUserDetail(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        avatarUrl: true,
        isEmailVerified: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { name: true } },
        customer: {
          include: {
            bookings: {
              orderBy: { createdAt: 'desc' },
              include: {
                hotel: { select: { id: true, name: true, city: true, slug: true } },
                roomType: { select: { name: true } },
                commission: { select: { commissionAmount: true, settlementStatus: true } },
              },
            },
          },
        },
        hotelPartner: {
          include: {
            hotels: {
              where: { deletedAt: null },
              orderBy: { createdAt: 'desc' },
              select: {
                id: true,
                name: true,
                displayName: true,
                slug: true,
                tagline: true,
                description: true,
                address: true,
                locality: true,
                city: true,
                district: true,
                state: true,
                pinCode: true,
                category: true,
                starRating: true,
                approvalStatus: true,
                isFeatured: true,
                isVisible: true,
                isDraft: true,
                onboardingStep: true,
                hasWeddingFacilities: true,
                hasBanquetFacilities: true,
                startingPrice: true,
                totalFloors: true,
                totalRooms: true,
                totalCapacity: true,
                establishedYear: true,
                checkInTime: true,
                checkOutTime: true,
                gstRate: true,
                createdAt: true,
                images: { take: 4, orderBy: { isCover: 'desc' }, select: { url: true, altText: true, isCover: true } },
                _count: {
                  select: {
                    roomTypes: true,
                    images: true,
                    documents: true,
                    reviews: true,
                    enquiries: true,
                    bookings: true,
                  },
                },
              },
            },
          },
        },
        vendorProfile: {
          select: {
            id: true,
            businessName: true,
            category: true,
            baseCity: true,
            approvalStatus: true,
          },
        },
      },
    });
    if (!user) throw new NotFoundException('User not found.');

    const enquiryOr: Array<Record<string, unknown>> = [
      { contactEmail: user.email },
    ];
    if (user.phone) enquiryOr.push({ contactPhone: user.phone });
    if (user.customer?.id) enquiryOr.push({ customerId: user.customer.id });

    const enquiries = await this.prisma.enquiry.findMany({
      where: { OR: enquiryOr },
      orderBy: { createdAt: 'desc' },
      include: {
        hotel: { select: { name: true, city: true, slug: true } },
        weddingVenue: { select: { name: true, city: true } },
      },
    });

    const bookings = user.customer?.bookings || [];
    const confirmedStatuses: string[] = [
      BookingStatus.CONFIRMED,
      BookingStatus.CHECKED_IN,
      BookingStatus.COMPLETED,
    ];
    const confirmedBookings = bookings.filter((b) => confirmedStatuses.includes(String(b.status))).length;
    const totalSpend = bookings.reduce((s, b) => s + Number(b.totalAmount || 0), 0);

    return {
      success: true,
      data: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        isEmailVerified: user.isEmailVerified,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
        role: user.role.name,
        bookings,
        enquiries,
        partner: user.hotelPartner
          ? {
              id: user.hotelPartner.id,
              businessName: user.hotelPartner.businessName,
              businessType: user.hotelPartner.businessType,
              businessEmail: user.hotelPartner.businessEmail,
              mobileNumber: user.hotelPartner.mobileNumber,
              businessAddress: user.hotelPartner.businessAddress,
              city: user.hotelPartner.city,
              state: user.hotelPartner.state,
              pinCode: user.hotelPartner.pinCode,
              country: user.hotelPartner.country,
              gstNumber: user.hotelPartner.gstNumber,
              panNumber: user.hotelPartner.panNumber,
              documentUrl: user.hotelPartner.documentUrl,
              website: user.hotelPartner.website,
              commissionRate: user.hotelPartner.commissionRate,
              approvalStatus: user.hotelPartner.approvalStatus,
              approvalNotes: user.hotelPartner.approvalNotes,
              approvedAt: user.hotelPartner.approvedAt,
              declaredTerms: user.hotelPartner.declaredTerms,
              createdAt: user.hotelPartner.createdAt,
              hotels: user.hotelPartner.hotels,
            }
          : null,
        vendor: user.vendorProfile,
        summary: {
          totalBookings: bookings.length,
          confirmedBookings,
          totalEnquiries: enquiries.length,
          totalSpend,
        },
      },
    };
  }

  async updateUser(
    id: string,
    body: {
      fullName?: string;
      phone?: string;
      role?: RoleName;
      isEmailVerified?: boolean;
      isActive?: boolean;
    },
    actor: AuthenticatedUser,
  ) {
    const existing = await this.prisma.user.findUnique({
      where: { id },
      include: { role: true },
    });
    if (!existing) throw new NotFoundException('User not found.');

    if (
      (body.role === RoleName.SUPER_ADMIN || existing.role.name === RoleName.SUPER_ADMIN) &&
      actor.role !== RoleName.SUPER_ADMIN
    ) {
      throw new ForbiddenException('Only a Super Admin can modify Super Admin accounts.');
    }

    let roleId: string | undefined;
    if (body.role) {
      const roleRec = await this.prisma.role.findUnique({ where: { name: body.role } });
      if (!roleRec) throw new NotFoundException(`Role "${body.role}" not found.`);
      roleId = roleRec.id;
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id },
        data: {
          ...(body.fullName !== undefined && body.fullName.trim()
            ? { fullName: body.fullName.trim() }
            : {}),
          ...(body.phone !== undefined ? { phone: body.phone.trim() || null } : {}),
          ...(roleId ? { roleId } : {}),
          ...(body.isEmailVerified !== undefined ? { isEmailVerified: body.isEmailVerified } : {}),
          ...(body.isActive !== undefined ? { isActive: body.isActive } : {}),
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          isEmailVerified: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          role: { select: { name: true } },
        },
      });
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: 'ADMIN_USER_UPDATED',
          entity: 'User',
          entityId: id,
          metadata: JSON.stringify({
            fullName: u.fullName,
            role: u.role.name,
            isEmailVerified: u.isEmailVerified,
            isActive: u.isActive,
          }),
        },
      });
      return u;
    });

    return {
      success: true,
      message: `User "${updated.fullName}" updated successfully.`,
      data: { ...updated, role: updated.role.name },
    };
  }

  async createUser(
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
    actor: AuthenticatedUser,
  ) {
    const email = (body.email || '').trim().toLowerCase();
    if (!email || !body.fullName?.trim() || !body.password || body.password.length < 6) {
      throw new BadRequestException('Full name, valid email, and password (6+ chars) are required.');
    }
    if (body.role === RoleName.SUPER_ADMIN && actor.role !== RoleName.SUPER_ADMIN) {
      throw new ForbiddenException('Only a Super Admin can create Super Admin accounts.');
    }
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException(`An account with email "${email}" already exists.`);
    }
    const roleRec = await this.prisma.role.findUnique({ where: { name: body.role || RoleName.CUSTOMER } });
    if (!roleRec) throw new NotFoundException(`Role "${body.role}" not found.`);

    const passwordHash = await bcrypt.hash(body.password, 12);

    const created = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          fullName: body.fullName.trim(),
          email,
          phone: body.phone?.trim() || null,
          passwordHash,
          roleId: roleRec.id,
          isEmailVerified: body.isEmailVerified ?? true,
          isActive: body.isActive ?? true,
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          isEmailVerified: true,
          isActive: true,
          createdAt: true,
          role: { select: { name: true } },
        },
      });

      if (body.role === RoleName.CUSTOMER) {
        await tx.customer.create({
          data: {
            userId: user.id,
            city: body.city?.trim() || null,
            state: body.state?.trim() || null,
          },
        });
      } else if (body.role === RoleName.HOTEL_PARTNER) {
        await tx.hotelPartner.create({
          data: {
            userId: user.id,
            businessName: body.businessName?.trim() || `${body.fullName.trim()} Hospitality`,
            businessEmail: email,
            mobileNumber: body.phone?.trim() || '0000000000',
            businessType: 'HOTEL',
            businessAddress: body.city?.trim() || 'Odisha',
            city: body.city?.trim() || 'Bhubaneswar',
            state: body.state?.trim() || 'Odisha',
            pinCode: '751001',
            declaredTerms: true,
            approvalStatus: ApprovalStatus.APPROVED,
          },
        });
      } else if (body.role === RoleName.WEDDING_VENDOR) {
        const vName = body.businessName?.trim() || body.fullName.trim();
        await tx.vendor.create({
          data: {
            userId: user.id,
            businessName: vName,
            slug: `${toSlug(vName)}-${Date.now().toString(36)}`,
            category: 'PLANNER',
            description: `${vName} — wedding & event partner on Travel Mitra.`,
            baseCity: body.city?.trim() || 'Bhubaneswar',
            state: body.state?.trim() || 'Odisha',
            contactEmail: email,
            contactPhone: body.phone?.trim() || null,
            approvalStatus: ApprovalStatus.APPROVED,
          },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: 'ADMIN_USER_CREATED',
          entity: 'User',
          entityId: user.id,
          metadata: JSON.stringify({ email: user.email, role: user.role.name }),
        },
      });
      return user;
    });

    return {
      success: true,
      message: `User "${created.fullName}" (${created.role.name}) created successfully.`,
      data: { ...created, role: created.role.name },
    };
  }

  private async resolveDestinationId(destinationId?: string, city?: string): Promise<string> {
    if (destinationId) {
      const found = await this.prisma.destination.findUnique({ where: { id: destinationId } });
      if (found) return found.id;
    }
    if (city) {
      const byCity = await this.prisma.destination.findFirst({
        where: { name: { contains: city.trim() } },
      });
      if (byCity) return byCity.id;
    }
    const first = await this.prisma.destination.findFirst({ orderBy: { displayOrder: 'asc' } });
    if (!first) throw new BadRequestException('No destination exists in database.');
    return first.id;
  }

  async createHotel(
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
    actor: AuthenticatedUser,
  ) {
    if (!body.name?.trim() || !body.city?.trim() || !body.description?.trim()) {
      throw new BadRequestException('Hotel name, city, and description are required.');
    }
    const destinationId = await this.resolveDestinationId(body.destinationId, body.city);
    const slug = `${toSlug(body.name)}-${Date.now().toString(36).slice(-4)}`;

    const hotel = await this.prisma.$transaction(async (tx) => {
      const h = await tx.hotel.create({
        data: {
          name: body.name.trim(),
          slug,
          destinationId,
          category: body.category || 'LUXURY_HOTEL',
          starRating: Number(body.starRating || 4),
          city: body.city.trim(),
          state: body.state?.trim() || 'Odisha',
          address: body.address?.trim() || `${body.city.trim()}, ${body.state?.trim() || 'Odisha'}`,
          pinCode: body.pinCode?.trim() || '751001',
          country: body.country?.trim() || 'India',
          contactEmail: body.contactEmail?.trim() || null,
          contactPhone: body.contactPhone?.trim() || null,
          checkInTime: body.checkInTime?.trim() || '14:00',
          checkOutTime: body.checkOutTime?.trim() || '11:00',
          startingPrice: Number(body.startingPrice || 0),
          tagline: body.tagline?.trim() || null,
          description: body.description.trim(),
          policies: body.policies?.trim() || null,
          cancellationPolicy: body.cancellationPolicy?.trim() || null,
          nearbyAttractions: JSON.stringify(body.nearbyAttractions || []),
          hasWeddingFacilities: Boolean(body.hasWeddingFacilities),
          hasBanquetFacilities: Boolean(body.hasBanquetFacilities),
          isFeatured: Boolean(body.isFeatured),
          approvalStatus: ApprovalStatus.APPROVED,
          isVisible: true,
          ...(body.facilities?.length
            ? { facilities: { create: body.facilities.map((name) => ({ name: name.trim() })) } }
            : {}),
          ...(body.coverImageUrl?.trim()
            ? {
                images: {
                  create: [
                    { url: body.coverImageUrl.trim(), altText: body.name.trim(), isCover: true },
                  ],
                },
              }
            : {}),
        },
        include: { facilities: true, images: true },
      });
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: 'ADMIN_HOTEL_CREATED',
          entity: 'Hotel',
          entityId: h.id,
          metadata: JSON.stringify({ name: h.name, city: h.city }),
        },
      });
      return h;
    });

    return { success: true, message: `Hotel "${hotel.name}" added and published.`, data: hotel };
  }

  async createWeddingVenue(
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
    actor: AuthenticatedUser,
  ) {
    if (!body.name?.trim() || !body.city?.trim() || !body.description?.trim()) {
      throw new BadRequestException('Venue name, city, and description are required.');
    }
    const destinationId = await this.resolveDestinationId(body.destinationId, body.city);
    const slug = `${toSlug(body.name)}-${Date.now().toString(36).slice(-4)}`;

    const venue = await this.prisma.$transaction(async (tx) => {
      const v = await tx.weddingVenue.create({
        data: {
          name: body.name.trim(),
          slug,
          destinationId,
          style: body.style || 'BEACH',
          location: body.location?.trim() || body.city.trim(),
          city: body.city.trim(),
          state: body.state?.trim() || 'Odisha',
          guestCapacityMin: Number(body.guestCapacityMin || 50),
          guestCapacityMax: Number(body.guestCapacityMax || 500),
          startingPackagePrice: body.startingPackagePrice ? Number(body.startingPackagePrice) : null,
          description: body.description.trim(),
          coverImageUrl: body.coverImageUrl?.trim() || '/images/wedding-beach.jpg',
          hasCatering: body.hasCatering ?? true,
          hasDecoration: body.hasDecoration ?? true,
        },
      });
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: 'ADMIN_VENUE_CREATED',
          entity: 'WeddingVenue',
          entityId: v.id,
          metadata: JSON.stringify({ name: v.name, city: v.city }),
        },
      });
      return v;
    });

    return { success: true, message: `Wedding venue "${venue.name}" added.`, data: venue };
  }

  async createBanquet(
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
    actor: AuthenticatedUser,
  ) {
    if (!body.name?.trim() || !body.city?.trim() || !body.description?.trim()) {
      throw new BadRequestException('Banquet name, city, and description are required.');
    }
    const slug = `${toSlug(body.name)}-${Date.now().toString(36).slice(-4)}`;

    const banquet = await this.prisma.$transaction(async (tx) => {
      const b = await tx.banquet.create({
        data: {
          name: body.name.trim(),
          slug,
          spaceType: body.spaceType || 'INDOOR_BALLROOM',
          city: body.city.trim(),
          state: body.state?.trim() || 'Odisha',
          seatingCapacity: Number(body.seatingCapacity || 150),
          floatingCapacity: Number(body.floatingCapacity || Number(body.seatingCapacity || 150) * 1.4),
          areaSqFt: body.areaSqFt ? Number(body.areaSqFt) : null,
          startingPrice: body.startingPrice ? Number(body.startingPrice) : null,
          description: body.description.trim(),
          coverImageUrl: body.coverImageUrl?.trim() || '/images/banquet-hall.jpg',
        },
      });
      await tx.auditLog.create({
        data: {
          userId: actor.id,
          action: 'ADMIN_BANQUET_CREATED',
          entity: 'Banquet',
          entityId: b.id,
          metadata: JSON.stringify({ name: b.name, city: b.city }),
        },
      });
      return b;
    });

    return { success: true, message: `Banquet hall "${banquet.name}" added.`, data: banquet };
  }

  async listReviews() {
    const items = await this.prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      include: { hotel: { select: { name: true, city: true, slug: true } } },
    });
    return { success: true, data: items };
  }

  async toggleReviewApproval(id: string, isApproved: boolean) {
    const updated = await this.prisma.review.update({
      where: { id },
      data: { isApproved },
    });
    return { success: true, data: updated };
  }

  async listAuditLogs() {
    const items = await this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 40,
      include: { user: { select: { fullName: true, email: true } } },
    });
    return { success: true, data: items };
  }

  async getPlatformSettings() {
    const seoSettings = await this.prisma.sEOSetting.findMany({
      orderBy: { pageKey: 'asc' },
    });
    const destinations = await this.prisma.destination.findMany({
      orderBy: { displayOrder: 'asc' },
      include: { _count: { select: { hotels: true, weddingVenues: true } } },
    });
    return {
      success: true,
      data: {
        seoSettings,
        destinations,
        defaults: {
          commissionRate: Number(process.env.DEFAULT_COMMISSION_RATE || 12),
          gstRate: Number(process.env.DEFAULT_GST_RATE || 12),
          otpExpiryMinutes: Number(process.env.OTP_EXPIRY_MINUTES || 10),
          smtpConfigured: Boolean(
            process.env.SMTP_HOST &&
              process.env.SMTP_USER &&
              !process.env.SMTP_USER.includes('YOUR_GMAIL'),
          ),
          smtpUser: process.env.SMTP_USER || '',
        },
      },
    };
  }

  async upsertSeoSetting(body: {
    pageKey: string;
    title: string;
    description: string;
    canonicalUrl?: string;
    keywords?: string;
  }) {
    const setting = await this.prisma.sEOSetting.upsert({
      where: { pageKey: body.pageKey },
      update: {
        title: body.title,
        description: body.description,
        canonicalUrl: body.canonicalUrl || null,
        keywords: body.keywords
          ? JSON.stringify(body.keywords.split(',').map((k) => k.trim()).filter(Boolean))
          : '[]',
      },
      create: {
        pageKey: body.pageKey,
        title: body.title,
        description: body.description,
        canonicalUrl: body.canonicalUrl || null,
        keywords: body.keywords
          ? JSON.stringify(body.keywords.split(',').map((k) => k.trim()).filter(Boolean))
          : '[]',
      },
    });
    return { success: true, message: 'SEO setting saved.', data: setting };
  }

  async listPartners(status?: ApprovalStatus) {
    const items = await this.prisma.hotelPartner.findMany({
      where: { deletedAt: null, ...(status ? { approvalStatus: status } : {}) },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            avatarUrl: true,
            isEmailVerified: true,
          },
        },
        hotels: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            name: true,
            displayName: true,
            slug: true,
            tagline: true,
            address: true,
            city: true,
            state: true,
            pinCode: true,
            category: true,
            starRating: true,
            approvalStatus: true,
            startingPrice: true,
            isFeatured: true,
            isVisible: true,
            isDraft: true,
            onboardingStep: true,
            hasWeddingFacilities: true,
            hasBanquetFacilities: true,
            totalRooms: true,
            totalCapacity: true,
            gstRate: true,
            checkInTime: true,
            checkOutTime: true,
            images: { take: 1, orderBy: { isCover: 'desc' }, select: { url: true } },
            _count: {
              select: {
                roomTypes: true,
                images: true,
                documents: true,
                reviews: true,
                enquiries: true,
                bookings: true,
              },
            },
          },
        },
        _count: { select: { hotels: true } },
      },
    });
    return { success: true, data: items };
  }

  async updatePartnerStatus(id: string, status: ApprovalStatus, notes: string | undefined, adminId: string) {
    const partner = await this.prisma.hotelPartner.findUnique({ where: { id } });
    if (!partner) throw new NotFoundException('Partner not found.');

    const updated = await this.prisma.$transaction(async (tx) => {
      const p = await tx.hotelPartner.update({
        where: { id },
        data: {
          approvalStatus: status,
          approvalNotes: notes,
          ...(status === ApprovalStatus.APPROVED ? { approvedAt: new Date() } : {}),
        },
      });
      await tx.auditLog.create({
        data: {
          userId: adminId,
          action: 'PARTNER_STATUS_UPDATED',
          entity: 'HotelPartner',
          entityId: id,
          metadata: JSON.stringify({ status, notes }),
        },
      });
      return p;
    });

    return { success: true, data: updated };
  }

  async listCommissions(settlementStatus?: SettlementStatus) {
    const items = await this.prisma.commission.findMany({
      where: settlementStatus ? { settlementStatus } : {},
      orderBy: { createdAt: 'desc' },
      include: {
        booking: {
          select: {
            bookingCode: true,
            status: true,
            hotel: { select: { name: true, city: true } },
          },
        },
      },
    });
    return { success: true, data: items };
  }

  async settleCommission(id: string) {
    const updated = await this.prisma.commission.update({
      where: { id },
      data: { settlementStatus: SettlementStatus.SETTLED, settledAt: new Date() },
    });
    return { success: true, data: updated };
  }
}
