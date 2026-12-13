import { Injectable, NotFoundException } from '@nestjs/common';
import { ApprovalStatus, VendorCategory, VenueSpaceType, WeddingStyle } from '../../common/constants/enums';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class WeddingsService {
  constructor(private readonly prisma: PrismaService) {}

  async listVenues(params: { style?: WeddingStyle; destination?: string; minGuests?: number }) {
    const items = await this.prisma.weddingVenue.findMany({
      where: {
        ...(params.style ? { style: params.style } : {}),
        ...(params.destination ? { destination: { slug: params.destination } } : {}),
        ...(params.minGuests ? { guestCapacityMax: { gte: params.minGuests } } : {}),
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      include: {
        destination: { select: { name: true, slug: true, state: true } },
        packages: { where: { isActive: true }, orderBy: { priceInr: 'asc' } },
      },
    });
    return { success: true, data: items };
  }

  async getVenueBySlug(slug: string) {
    const venue = await this.prisma.weddingVenue.findUnique({
      where: { slug },
      include: {
        destination: true,
        hotel: { select: { id: true, name: true, slug: true, starRating: true } },
        packages: { where: { isActive: true }, orderBy: { priceInr: 'asc' } },
      },
    });
    if (!venue) throw new NotFoundException('Wedding venue not found.');
    return { success: true, data: venue };
  }

  async listPlanners() {
    const items = await this.prisma.weddingPlanner.findMany({
      orderBy: [{ isFeatured: 'desc' }, { yearsExperience: 'desc' }],
    });
    return { success: true, data: items };
  }

  async listBanquets(params: { spaceType?: VenueSpaceType; city?: string }) {
    const items = await this.prisma.banquet.findMany({
      where: {
        ...(params.spaceType ? { spaceType: params.spaceType } : {}),
        ...(params.city ? { city: { contains: params.city } } : {}),
      },
      orderBy: [{ isFeatured: 'desc' }, { seatingCapacity: 'desc' }],
      include: { hotel: { select: { name: true, slug: true } } },
    });
    return { success: true, data: items };
  }

  async listVendors(category?: VendorCategory) {
    const items = await this.prisma.vendor.findMany({
      where: {
        approvalStatus: ApprovalStatus.APPROVED,
        ...(category ? { category } : {}),
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    });
    return { success: true, data: items };
  }
}
