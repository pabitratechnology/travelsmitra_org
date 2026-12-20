import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ApprovalStatus, RoleName } from '../../common/constants/enums';
import { PrismaService } from '../../database/prisma.service';
import { toSlug } from '../../common/utils/slug.util';
import { AuthenticatedUser } from '../../decorators/current-user.decorator';
import { CreateHotelDto, FilterHotelsDto, UpdateHotelApprovalDto } from './dto/hotel.dto';

@Injectable()
export class HotelsService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublicHotels(query: FilterHotelsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 30;
    const skip = (page - 1) * limit;

    const where: Prisma.HotelWhereInput = {
      deletedAt: null,
      approvalStatus: ApprovalStatus.APPROVED,
      isVisible: true,
    };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search } },
        { city: { contains: query.search } },
        { state: { contains: query.search } },
        { description: { contains: query.search } },
      ];
    }

    if (query.destination) {
      where.destination = { slug: query.destination };
    }

    if (query.state) {
      where.state = { equals: query.state };
    }

    if (query.category) {
      where.category = query.category;
    }

    if (query.starRating) {
      where.starRating = { gte: query.starRating };
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.startingPrice = {
        ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
        ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
      };
    }

    if (query.weddingOnly === 'true') {
      where.hasWeddingFacilities = true;
    }

    if (query.facilities) {
      const names = query.facilities.split(',').map((f) => f.trim()).filter(Boolean);
      if (names.length > 0) {
        where.facilities = {
          some: { name: { in: names } },
        };
      }
    }

    if (query.guests) {
      where.roomTypes = {
        some: {
          maxAdults: { gte: query.guests },
          isActive: true,
        },
      };
    }

    let orderBy: Prisma.HotelOrderByWithRelationInput[] = [{ isFeatured: 'desc' }, { createdAt: 'desc' }];
    switch (query.sort) {
      case 'price_asc':
        orderBy = [{ startingPrice: 'asc' }];
        break;
      case 'price_desc':
        orderBy = [{ startingPrice: 'desc' }];
        break;
      case 'rating_desc':
        orderBy = [{ verifiedRating: 'desc' }, { starRating: 'desc' }];
        break;
      case 'newest':
        orderBy = [{ createdAt: 'desc' }];
        break;
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.hotel.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          destination: { select: { name: true, slug: true, state: true } },
          images: { orderBy: [{ isCover: 'desc' }, { displayOrder: 'asc' }], take: 3 },
          facilities: { take: 6 },
          _count: { select: { roomTypes: true, reviews: true } },
        },
      }),
      this.prisma.hotel.count({ where }),
    ]);

    return {
      success: true,
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findBySlug(slug: string) {
    const hotel = await this.prisma.hotel.findFirst({
      where: {
        slug,
        deletedAt: null,
        approvalStatus: ApprovalStatus.APPROVED,
        isVisible: true,
      },
      include: {
        destination: true,
        images: { orderBy: [{ isCover: 'desc' }, { displayOrder: 'asc' }] },
        facilities: true,
        roomTypes: {
          where: { isActive: true },
          include: { images: { orderBy: { displayOrder: 'asc' } } },
          orderBy: { weekdayPrice: 'asc' },
        },
        banquets: true,
        weddingVenues: { include: { packages: true } },
        eventConfig: true,
        seo: true,
        propertyVenues: { where: { isActive: true }, orderBy: { createdAt: 'desc' } },
        eventPackages: { where: { isActive: true }, orderBy: [{ isPopular: 'desc' }, { createdAt: 'asc' }] },
        reviews: {
          where: { isApproved: true },
          orderBy: { createdAt: 'desc' },
          take: 12,
        },
      },
    });

    if (!hotel) {
      throw new NotFoundException('Hotel property not found.');
    }

    const parseJsonArray = (v: string | null | undefined): string[] => {
      if (!v) return [];
      try {
        const parsed = JSON.parse(v);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    };

    return {
      success: true,
      data: {
        ...hotel,
        nearbyAttractions: parseJsonArray(hotel.nearbyAttractions),
        videoUrls: parseJsonArray(hotel.videoUrls),
        roomTypes: hotel.roomTypes.map((rt) => ({
          ...rt,
          amenities: parseJsonArray(rt.amenities),
        })),
      },
    };
  }

  async createHotel(dto: CreateHotelDto, user: AuthenticatedUser) {
    const isAdmin =
      user.role === RoleName.SUPER_ADMIN || user.role === RoleName.ADMIN;
    const baseSlug = toSlug(`${dto.name}-${dto.city}`);
    const slug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const hotel = await this.prisma.hotel.create({
      data: {
        partnerId: user.role === RoleName.HOTEL_PARTNER ? user.partnerId : null,
        destinationId: dto.destinationId,
        name: dto.name.trim(),
        slug,
        tagline: dto.tagline,
        description: dto.description,
        category: dto.category,
        starRating: dto.starRating,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        pinCode: dto.pinCode,
        country: dto.country || 'India',
        latitude: dto.latitude,
        longitude: dto.longitude,
        contactEmail: dto.contactEmail,
        contactPhone: dto.contactPhone,
        checkInTime: dto.checkInTime || '14:00',
        checkOutTime: dto.checkOutTime || '11:00',
        startingPrice: dto.startingPrice,
        policies: dto.policies,
        cancellationPolicy: dto.cancellationPolicy,
        nearbyAttractions: JSON.stringify(dto.nearbyAttractions || []),
        hasWeddingFacilities: dto.hasWeddingFacilities ?? false,
        hasBanquetFacilities: dto.hasBanquetFacilities ?? false,
        approvalStatus: isAdmin ? ApprovalStatus.APPROVED : ApprovalStatus.PENDING_APPROVAL,
        facilities: dto.facilities?.length
          ? { create: dto.facilities.map((name) => ({ name })) }
          : undefined,
      },
      include: { facilities: true, images: true },
    });

    return { success: true, data: hotel };
  }

  async updateApproval(id: string, dto: UpdateHotelApprovalDto, adminUserId: string) {
    const existing = await this.prisma.hotel.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Hotel not found.');

    const updated = await this.prisma.$transaction(async (tx) => {
      const h = await tx.hotel.update({
        where: { id },
        data: {
          approvalStatus: dto.approvalStatus,
          ...(dto.isFeatured !== undefined ? { isFeatured: dto.isFeatured } : {}),
          ...(dto.isVisible !== undefined ? { isVisible: dto.isVisible } : {}),
          approvalNotes: dto.approvalNotes,
        },
      });
      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          action: 'HOTEL_APPROVAL_UPDATED',
          entity: 'Hotel',
          entityId: id,
          metadata: JSON.stringify({
            status: dto.approvalStatus,
            isFeatured: dto.isFeatured,
            isVisible: dto.isVisible,
            notes: dto.approvalNotes,
          }),
        },
      });
      return h;
    });

    return {
      success: true,
      message: `Hotel updated (${updated.approvalStatus}${updated.isFeatured ? ', Featured' : ''}${updated.isVisible ? ', Visible' : ', Hidden'}).`,
      data: updated,
    };
  }

  async updateHotel(
    id: string,
    body: {
      name?: string;
      tagline?: string;
      description?: string;
      category?: string;
      starRating?: number;
      address?: string;
      city?: string;
      state?: string;
      pinCode?: string;
      contactEmail?: string;
      contactPhone?: string;
      checkInTime?: string;
      checkOutTime?: string;
      startingPrice?: number;
      policies?: string;
      cancellationPolicy?: string;
      hasWeddingFacilities?: boolean;
      hasBanquetFacilities?: boolean;
    },
    user: AuthenticatedUser,
  ) {
    const existing = await this.prisma.hotel.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Hotel not found.');
    if (user.role === RoleName.HOTEL_PARTNER && existing.partnerId !== user.partnerId) {
      throw new ForbiddenException('You can only edit your own properties.');
    }

    const raw = body as Record<string, unknown>;
    const updated = await this.prisma.hotel.update({
      where: { id },
      data: {
        ...(body.name ? { name: body.name.trim() } : {}),
        ...(raw.displayName !== undefined ? { displayName: String(raw.displayName || '').trim() || null } : {}),
        ...(body.tagline !== undefined ? { tagline: body.tagline } : {}),
        ...(body.description ? { description: body.description } : {}),
        ...(Array.isArray(raw.highlights) ? { highlights: JSON.stringify(raw.highlights) } : {}),
        ...(body.category ? { category: body.category } : {}),
        ...(raw.ownershipType !== undefined ? { ownershipType: String(raw.ownershipType || '').trim() || null } : {}),
        ...(raw.establishedYear !== undefined ? { establishedYear: Number(raw.establishedYear) || null } : {}),
        ...(raw.totalFloors !== undefined ? { totalFloors: Number(raw.totalFloors) || null } : {}),
        ...(raw.totalRooms !== undefined ? { totalRooms: Number(raw.totalRooms) || null } : {}),
        ...(raw.totalCapacity !== undefined ? { totalCapacity: Number(raw.totalCapacity) || null } : {}),
        ...(body.starRating !== undefined ? { starRating: Number(body.starRating) } : {}),
        ...(body.address ? { address: body.address } : {}),
        ...(raw.locality !== undefined ? { locality: String(raw.locality || '').trim() || null } : {}),
        ...(raw.district !== undefined ? { district: String(raw.district || '').trim() || null } : {}),
        ...(raw.landmark !== undefined ? { landmark: String(raw.landmark || '').trim() || null } : {}),
        ...(body.city ? { city: body.city } : {}),
        ...(body.state ? { state: body.state } : {}),
        ...(body.pinCode ? { pinCode: body.pinCode } : {}),
        ...(raw.googleMapsUrl !== undefined ? { googleMapsUrl: String(raw.googleMapsUrl || '').trim() || null } : {}),
        ...(raw.virtualTourUrl !== undefined ? { virtualTourUrl: String(raw.virtualTourUrl || '').trim() || null } : {}),
        ...(Array.isArray(raw.videoUrls) ? { videoUrls: JSON.stringify(raw.videoUrls) } : {}),
        ...(body.contactEmail !== undefined ? { contactEmail: body.contactEmail } : {}),
        ...(body.contactPhone !== undefined ? { contactPhone: body.contactPhone } : {}),
        ...(body.checkInTime ? { checkInTime: body.checkInTime } : {}),
        ...(body.checkOutTime ? { checkOutTime: body.checkOutTime } : {}),
        ...(raw.earlyCheckInPolicy !== undefined ? { earlyCheckInPolicy: String(raw.earlyCheckInPolicy || '').trim() || null } : {}),
        ...(raw.lateCheckOutPolicy !== undefined ? { lateCheckOutPolicy: String(raw.lateCheckOutPolicy || '').trim() || null } : {}),
        ...(raw.childPolicy !== undefined ? { childPolicy: String(raw.childPolicy || '').trim() || null } : {}),
        ...(raw.petPolicy !== undefined ? { petPolicy: String(raw.petPolicy || '').trim() || null } : {}),
        ...(raw.smokingPolicy !== undefined ? { smokingPolicy: String(raw.smokingPolicy || '').trim() || null } : {}),
        ...(raw.idRequirement !== undefined ? { idRequirement: String(raw.idRequirement || '').trim() || null } : {}),
        ...(raw.noShowPolicy !== undefined ? { noShowPolicy: String(raw.noShowPolicy || '').trim() || null } : {}),
        ...(raw.advancePaymentPolicy !== undefined ? { advancePaymentPolicy: String(raw.advancePaymentPolicy || '').trim() || null } : {}),
        ...(raw.gstRate !== undefined ? { gstRate: Number(raw.gstRate) } : {}),
        ...(body.startingPrice !== undefined ? { startingPrice: Number(body.startingPrice) } : {}),
        ...(body.policies !== undefined ? { policies: body.policies } : {}),
        ...(body.cancellationPolicy !== undefined ? { cancellationPolicy: body.cancellationPolicy } : {}),
        ...(body.hasWeddingFacilities !== undefined ? { hasWeddingFacilities: body.hasWeddingFacilities } : {}),
        ...(body.hasBanquetFacilities !== undefined ? { hasBanquetFacilities: body.hasBanquetFacilities } : {}),
        ...(raw.isDraft !== undefined ? { isDraft: Boolean(raw.isDraft) } : {}),
        ...(raw.onboardingStep !== undefined ? { onboardingStep: Number(raw.onboardingStep) || 1 } : {}),
      },
      include: { images: true, roomTypes: true, facilities: true, seo: true, documents: true },
    });

    return { success: true, message: 'Hotel property updated.', data: updated };
  }

  async addHotelImage(
    hotelId: string,
    body: { url: string; altText?: string; isCover?: boolean; displayOrder?: number },
    user: AuthenticatedUser,
  ) {
    const existing = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!existing) throw new NotFoundException('Hotel not found.');
    if (user.role === RoleName.HOTEL_PARTNER && existing.partnerId !== user.partnerId) {
      throw new ForbiddenException('You can only add images to your own properties.');
    }

    if (body.isCover) {
      await this.prisma.hotelImage.updateMany({
        where: { hotelId },
        data: { isCover: false },
      });
    }

    const image = await this.prisma.hotelImage.create({
      data: {
        hotelId,
        url: body.url.trim(),
        altText: body.altText?.trim() || 'Property photo',
        isCover: Boolean(body.isCover),
        displayOrder: Number.isFinite(body.displayOrder) ? Number(body.displayOrder) : 0,
      },
    });
    return { success: true, message: 'Image added to gallery.', data: image };
  }

  async updateHotelImage(
    hotelId: string,
    imageId: string,
    body: { isCover?: boolean; altText?: string; displayOrder?: number },
    user: AuthenticatedUser,
  ) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found.');
    if (user.role === RoleName.HOTEL_PARTNER && hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('Unauthorized.');
    }
    const existing = await this.prisma.hotelImage.findFirst({ where: { id: imageId, hotelId } });
    if (!existing) throw new NotFoundException('Image not found.');

    if (body.isCover) {
      await this.prisma.hotelImage.updateMany({
        where: { hotelId },
        data: { isCover: false },
      });
    }

    const updated = await this.prisma.hotelImage.update({
      where: { id: imageId },
      data: {
        ...(body.isCover !== undefined ? { isCover: body.isCover } : {}),
        ...(body.altText !== undefined ? { altText: body.altText.trim() } : {}),
        ...(body.displayOrder !== undefined ? { displayOrder: Number(body.displayOrder) } : {}),
      },
    });
    return { success: true, message: 'Photo updated.', data: updated };
  }

  async deleteHotelImage(hotelId: string, imageId: string, user: AuthenticatedUser) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found.');
    if (user.role === RoleName.HOTEL_PARTNER && hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('Unauthorized.');
    }
    await this.prisma.hotelImage.deleteMany({ where: { id: imageId, hotelId } });
    return { success: true, message: 'Photo removed from gallery.' };
  }

  async addHotelDocument(
    hotelId: string,
    body: { docType: string; fileName: string; fileUrl: string },
    user: AuthenticatedUser,
  ) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found.');
    if (user.role === RoleName.HOTEL_PARTNER && hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('Unauthorized.');
    }
    const doc = await this.prisma.propertyDocument.create({
      data: {
        hotelId,
        docType: body.docType || 'GST',
        fileName: body.fileName,
        fileUrl: body.fileUrl,
        status: 'PENDING',
      },
    });
    return { success: true, message: 'Verification document uploaded.', data: doc };
  }

  async updateDocumentStatus(
    hotelId: string,
    docId: string,
    body: { status: string; notes?: string },
    adminUserId: string,
  ) {
    const doc = await this.prisma.propertyDocument.findFirst({ where: { id: docId, hotelId } });
    if (!doc) throw new NotFoundException('Document not found.');
    const updated = await this.prisma.$transaction(async (tx) => {
      const d = await tx.propertyDocument.update({
        where: { id: docId },
        data: { status: body.status, notes: body.notes ?? null },
      });
      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          action: 'PROPERTY_DOCUMENT_REVIEWED',
          entity: 'PropertyDocument',
          entityId: docId,
          metadata: JSON.stringify({ hotelId, docType: doc.docType, status: body.status }),
        },
      });
      return d;
    });
    return { success: true, message: `Document marked ${body.status}.`, data: updated };
  }

  async upsertPropertySeo(
    hotelId: string,
    body: {
      metaTitle?: string;
      metaDescription?: string;
      focusKeyword?: string;
      secondaryKeywords?: string;
      canonicalUrl?: string;
      ogTitle?: string;
      ogDescription?: string;
      robotsIndex?: boolean;
    },
    user: AuthenticatedUser,
  ) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found.');
    if (user.role === RoleName.HOTEL_PARTNER && hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('Unauthorized.');
    }
    const seo = await this.prisma.propertySEO.upsert({
      where: { hotelId },
      create: {
        hotelId,
        metaTitle: body.metaTitle ?? null,
        metaDescription: body.metaDescription ?? null,
        focusKeyword: body.focusKeyword ?? null,
        secondaryKeywords: body.secondaryKeywords ?? null,
        canonicalUrl: body.canonicalUrl ?? null,
        ogTitle: body.ogTitle ?? null,
        ogDescription: body.ogDescription ?? null,
        robotsIndex: body.robotsIndex ?? true,
      },
      update: {
        ...(body.metaTitle !== undefined ? { metaTitle: body.metaTitle } : {}),
        ...(body.metaDescription !== undefined ? { metaDescription: body.metaDescription } : {}),
        ...(body.focusKeyword !== undefined ? { focusKeyword: body.focusKeyword } : {}),
        ...(body.secondaryKeywords !== undefined ? { secondaryKeywords: body.secondaryKeywords } : {}),
        ...(body.canonicalUrl !== undefined ? { canonicalUrl: body.canonicalUrl } : {}),
        ...(body.ogTitle !== undefined ? { ogTitle: body.ogTitle } : {}),
        ...(body.ogDescription !== undefined ? { ogDescription: body.ogDescription } : {}),
        ...(body.robotsIndex !== undefined ? { robotsIndex: body.robotsIndex } : {}),
      },
    });
    return { success: true, message: 'SEO metadata saved.', data: seo };
  }

  async getHotelManageDetail(hotelId: string, user: AuthenticatedUser) {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      include: {
        destination: { select: { name: true, state: true } },
        images: { orderBy: [{ isCover: 'desc' }, { displayOrder: 'asc' }, { createdAt: 'desc' }] },
        facilities: true,
        roomTypes: { where: { isActive: true }, orderBy: { weekdayPrice: 'asc' } },
        documents: { orderBy: { uploadedAt: 'desc' } },
        seo: true,
        eventConfig: true,
        propertyVenues: { orderBy: { createdAt: 'desc' } },
        eventPackages: { orderBy: [{ isPopular: 'desc' }, { createdAt: 'asc' }] },
      },
    });
    if (!hotel) throw new NotFoundException('Hotel not found.');
    if (user.role === RoleName.HOTEL_PARTNER && hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('Unauthorized.');
    }
    return { success: true, data: hotel };
  }

  async submitForApproval(hotelId: string, partnerId: string | null | undefined) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found.');
    if (hotel.partnerId !== partnerId) {
      throw new ForbiddenException('You can only submit your own properties.');
    }
    const updated = await this.prisma.hotel.update({
      where: { id: hotelId },
      data: { approvalStatus: ApprovalStatus.PENDING_APPROVAL },
    });
    return { success: true, data: updated };
  }

  private async assertEventOwner(hotelId: string, user: AuthenticatedUser) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found.');
    if (user.role === RoleName.HOTEL_PARTNER && hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('You can only manage events for your own properties.');
    }
    return hotel;
  }

  async getHotelEvents(hotelId: string) {
    const [config, venues, packages] = await Promise.all([
      this.prisma.propertyEventConfig.findUnique({ where: { hotelId } }),
      this.prisma.propertyVenue.findMany({ where: { hotelId }, orderBy: { createdAt: 'desc' } }),
      this.prisma.propertyEventPackage.findMany({
        where: { hotelId },
        orderBy: [{ isPopular: 'desc' }, { createdAt: 'asc' }],
      }),
    ]);
    return { success: true, data: { config, venues, packages } };
  }

  async upsertEventConfig(
    hotelId: string,
    body: {
      isEnabled?: boolean;
      eventCategories?: string[];
      venueTypes?: string[];
      weddingServices?: string[];
      ceremonies?: string[];
      guestAccommodation?: string[];
      cateringOptions?: string[];
      cateringPricing?: Record<string, unknown>;
      corporateSpaces?: string[];
      corporateTech?: string[];
      corporatePricing?: Record<string, unknown>;
      socialEvents?: string[];
      notes?: string;
    },
    user: AuthenticatedUser,
  ) {
    await this.assertEventOwner(hotelId, user);
    const data = {
      isEnabled: body.isEnabled ?? true,
      eventCategoriesJson: JSON.stringify(body.eventCategories || []),
      venueTypesJson: JSON.stringify(body.venueTypes || []),
      weddingServicesJson: JSON.stringify(body.weddingServices || []),
      ceremoniesJson: JSON.stringify(body.ceremonies || []),
      guestAccommodationJson: JSON.stringify(body.guestAccommodation || []),
      cateringOptionsJson: JSON.stringify(body.cateringOptions || []),
      cateringPricingJson: JSON.stringify(body.cateringPricing || {}),
      corporateSpacesJson: JSON.stringify(body.corporateSpaces || []),
      corporateTechJson: JSON.stringify(body.corporateTech || []),
      corporatePricingJson: JSON.stringify(body.corporatePricing || {}),
      socialEventsJson: JSON.stringify(body.socialEvents || []),
      notes: body.notes ?? null,
    };
    const config = await this.prisma.propertyEventConfig.upsert({
      where: { hotelId },
      create: { hotelId, ...data },
      update: data,
    });
    const hasWedding = (body.eventCategories || []).some((c) => /wedding|engagement|reception/i.test(c));
    const hasBanquet = (body.venueTypes || []).some((v) => /banquet|hall|ballroom|conference/i.test(v));
    if (hasWedding || hasBanquet) {
      await this.prisma.hotel.update({
        where: { id: hotelId },
        data: {
          ...(hasWedding ? { hasWeddingFacilities: true } : {}),
          ...(hasBanquet ? { hasBanquetFacilities: true } : {}),
        },
      });
    }
    return { success: true, message: 'Weddings & Events configuration saved.', data: config };
  }

  async createPropertyVenue(
    hotelId: string,
    body: Record<string, unknown>,
    user: AuthenticatedUser,
  ) {
    await this.assertEventOwner(hotelId, user);
    const venue = await this.prisma.propertyVenue.create({
      data: {
        hotelId,
        name: String(body.name || 'New Venue').trim(),
        description: body.description ? String(body.description) : null,
        venueType: String(body.venueType || 'Outdoor Wedding Lawn'),
        locationType: String(body.locationType || 'OUTDOOR'),
        areaSqFt: body.areaSqFt ? Number(body.areaSqFt) : null,
        minSeating: body.minSeating ? Number(body.minSeating) : null,
        maxSeating: body.maxSeating ? Number(body.maxSeating) : null,
        floatingCapacity: body.floatingCapacity ? Number(body.floatingCapacity) : null,
        theatreCapacity: body.theatreCapacity ? Number(body.theatreCapacity) : null,
        clusterCapacity: body.clusterCapacity ? Number(body.clusterCapacity) : null,
        classroomCapacity: body.classroomCapacity ? Number(body.classroomCapacity) : null,
        boardroomCapacity: body.boardroomCapacity ? Number(body.boardroomCapacity) : null,
        uShapeCapacity: body.uShapeCapacity ? Number(body.uShapeCapacity) : null,
        diningCapacity: body.diningCapacity ? Number(body.diningCapacity) : null,
        hasStage: Boolean(body.hasStage),
        hasDecoration: Boolean(body.hasDecoration),
        hasAc: Boolean(body.hasAc),
        parkingCapacity: body.parkingCapacity ? Number(body.parkingCapacity) : null,
        rentalHalfDay: body.rentalHalfDay ? Number(body.rentalHalfDay) : null,
        rentalFullDay: body.rentalFullDay ? Number(body.rentalFullDay) : null,
        imagesJson: JSON.stringify(Array.isArray(body.images) ? body.images : []),
        isActive: body.isActive !== false,
      },
    });
    return { success: true, message: `Venue "${venue.name}" added.`, data: venue };
  }

  async updatePropertyVenue(
    hotelId: string,
    venueId: string,
    body: Record<string, unknown>,
    user: AuthenticatedUser,
  ) {
    await this.assertEventOwner(hotelId, user);
    const updated = await this.prisma.propertyVenue.update({
      where: { id: venueId },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.description !== undefined ? { description: body.description ? String(body.description) : null } : {}),
        ...(body.venueType !== undefined ? { venueType: String(body.venueType) } : {}),
        ...(body.locationType !== undefined ? { locationType: String(body.locationType) } : {}),
        ...(body.areaSqFt !== undefined ? { areaSqFt: body.areaSqFt ? Number(body.areaSqFt) : null } : {}),
        ...(body.minSeating !== undefined ? { minSeating: body.minSeating ? Number(body.minSeating) : null } : {}),
        ...(body.maxSeating !== undefined ? { maxSeating: body.maxSeating ? Number(body.maxSeating) : null } : {}),
        ...(body.floatingCapacity !== undefined ? { floatingCapacity: body.floatingCapacity ? Number(body.floatingCapacity) : null } : {}),
        ...(body.theatreCapacity !== undefined ? { theatreCapacity: body.theatreCapacity ? Number(body.theatreCapacity) : null } : {}),
        ...(body.clusterCapacity !== undefined ? { clusterCapacity: body.clusterCapacity ? Number(body.clusterCapacity) : null } : {}),
        ...(body.classroomCapacity !== undefined ? { classroomCapacity: body.classroomCapacity ? Number(body.classroomCapacity) : null } : {}),
        ...(body.boardroomCapacity !== undefined ? { boardroomCapacity: body.boardroomCapacity ? Number(body.boardroomCapacity) : null } : {}),
        ...(body.uShapeCapacity !== undefined ? { uShapeCapacity: body.uShapeCapacity ? Number(body.uShapeCapacity) : null } : {}),
        ...(body.diningCapacity !== undefined ? { diningCapacity: body.diningCapacity ? Number(body.diningCapacity) : null } : {}),
        ...(body.hasStage !== undefined ? { hasStage: Boolean(body.hasStage) } : {}),
        ...(body.hasDecoration !== undefined ? { hasDecoration: Boolean(body.hasDecoration) } : {}),
        ...(body.hasAc !== undefined ? { hasAc: Boolean(body.hasAc) } : {}),
        ...(body.parkingCapacity !== undefined ? { parkingCapacity: body.parkingCapacity ? Number(body.parkingCapacity) : null } : {}),
        ...(body.rentalHalfDay !== undefined ? { rentalHalfDay: body.rentalHalfDay ? Number(body.rentalHalfDay) : null } : {}),
        ...(body.rentalFullDay !== undefined ? { rentalFullDay: body.rentalFullDay ? Number(body.rentalFullDay) : null } : {}),
        ...(body.images !== undefined ? { imagesJson: JSON.stringify(Array.isArray(body.images) ? body.images : []) } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
      },
    });
    return { success: true, message: `Venue "${updated.name}" updated.`, data: updated };
  }

  async deletePropertyVenue(hotelId: string, venueId: string, user: AuthenticatedUser) {
    await this.assertEventOwner(hotelId, user);
    await this.prisma.propertyVenue.delete({ where: { id: venueId } });
    return { success: true, message: 'Venue deleted.' };
  }

  async listEventsMarketplace(params: { city?: string; venueType?: string; minGuests?: number }) {
    const where: Prisma.PropertyVenueWhereInput = {
      isActive: true,
      hotel: {
        deletedAt: null,
        approvalStatus: ApprovalStatus.APPROVED,
        isVisible: true,
        ...(params.city ? { city: { contains: params.city } } : {}),
      },
      ...(params.venueType ? { venueType: { contains: params.venueType } } : {}),
      ...(params.minGuests ? { maxSeating: { gte: params.minGuests } } : {}),
    };

    const [venues, packages] = await Promise.all([
      this.prisma.propertyVenue.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 60,
        include: {
          hotel: {
            select: {
              id: true,
              name: true,
              slug: true,
              city: true,
              state: true,
              starRating: true,
              category: true,
            },
          },
        },
      }),
      this.prisma.propertyEventPackage.findMany({
        where: {
          isActive: true,
          hotel: {
            deletedAt: null,
            approvalStatus: ApprovalStatus.APPROVED,
            isVisible: true,
          },
        },
        orderBy: [{ isPopular: 'desc' }, { createdAt: 'desc' }],
        take: 24,
        include: {
          hotel: { select: { name: true, slug: true, city: true, state: true } },
        },
      }),
    ]);

    return { success: true, data: { venues, packages } };
  }

  async createEventPackage(
    hotelId: string,
    body: Record<string, unknown>,
    user: AuthenticatedUser,
  ) {
    await this.assertEventOwner(hotelId, user);
    const pkg = await this.prisma.propertyEventPackage.create({
      data: {
        hotelId,
        name: String(body.name || 'Custom Package').trim(),
        tier: String(body.tier || 'CUSTOM'),
        description: body.description ? String(body.description) : null,
        pricePerGuest: body.pricePerGuest ? Number(body.pricePerGuest) : null,
        fullVenueRental: body.fullVenueRental ? Number(body.fullVenueRental) : null,
        minGuests: body.minGuests ? Number(body.minGuests) : null,
        inclusionsJson: JSON.stringify(Array.isArray(body.inclusions) ? body.inclusions : []),
        advanceAmount: body.advanceAmount ? Number(body.advanceAmount) : null,
        securityDeposit: body.securityDeposit ? Number(body.securityDeposit) : null,
        isPopular: Boolean(body.isPopular),
        isActive: body.isActive !== false,
      },
    });
    return { success: true, message: `Package "${pkg.name}" added.`, data: pkg };
  }

  async deleteEventPackage(hotelId: string, packageId: string, user: AuthenticatedUser) {
    await this.assertEventOwner(hotelId, user);
    await this.prisma.propertyEventPackage.delete({ where: { id: packageId } });
    return { success: true, message: 'Event package deleted.' };
  }

  async listDestinations() {
    const destinations = await this.prisma.destination.findMany({
      orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'asc' }],
      include: {
        _count: {
          select: {
            hotels: { where: { approvalStatus: ApprovalStatus.APPROVED, isVisible: true } },
            weddingVenues: true,
          },
        },
      },
    });
    return { success: true, data: destinations };
  }

  async listRecentReviews() {
    const reviews = await this.prisma.review.findMany({
      where: { isApproved: true },
      orderBy: { createdAt: 'desc' },
      take: 9,
      include: {
        hotel: { select: { name: true, city: true, slug: true } },
      },
    });
    return { success: true, data: reviews };
  }

  async createReview(
    hotelId: string,
    body: { authorName: string; rating: number; title?: string; comment: string; source?: string },
  ) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel) throw new NotFoundException('Hotel property not found.');

    const rating = Math.max(1, Math.min(5, Math.round(Number(body.rating) || 5)));
    const review = await this.prisma.review.create({
      data: {
        hotelId,
        authorName: body.authorName.trim(),
        rating,
        title: body.title?.trim() || null,
        comment: body.comment.trim(),
        source: body.source || 'GUEST_SUBMISSION',
        isApproved: true,
      },
      include: {
        hotel: { select: { name: true, city: true, slug: true } },
      },
    });

    const agg = await this.prisma.review.aggregate({
      where: { hotelId, isApproved: true },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await this.prisma.hotel.update({
      where: { id: hotelId },
      data: {
        verifiedRating: agg._avg.rating ? Number(agg._avg.rating.toFixed(2)) : null,
        verifiedReviewCount: agg._count.rating,
        ratingSource: 'TRAVEL_MITRA_GUEST_REVIEWS',
      },
    });

    return {
      success: true,
      message: 'Thank you for sharing your review!',
      data: review,
    };
  }

  async getMyWishlist(userId: string) {
    const items = await this.prisma.wishlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        hotel: {
          include: {
            images: { orderBy: [{ isCover: 'desc' }, { displayOrder: 'asc' }], take: 3 },
            destination: { select: { name: true, state: true, slug: true } },
            _count: { select: { roomTypes: true, reviews: true } },
          },
        },
      },
    });

    const hotels = items
      .map((item) => item.hotel)
      .filter((h) => h && !h.deletedAt);

    return {
      success: true,
      data: hotels,
      ids: hotels.map((h) => h.id),
    };
  }

  async toggleWishlist(userId: string, hotelId: string) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
    if (!hotel || hotel.deletedAt) {
      throw new NotFoundException('Hotel property not found.');
    }

    const existing = await this.prisma.wishlistItem.findUnique({
      where: { userId_hotelId: { userId, hotelId } },
    });

    if (existing) {
      await this.prisma.wishlistItem.delete({ where: { id: existing.id } });
      return { success: true, saved: false, hotelId };
    }

    await this.prisma.wishlistItem.create({
      data: { userId, hotelId },
    });
    return { success: true, saved: true, hotelId };
  }
}
