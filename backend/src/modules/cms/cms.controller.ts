import { Controller, Get, Param } from '@nestjs/common';
import { ApprovalStatus } from '../../common/constants/enums';
import { Public } from '../../decorators/public.decorator';
import { PrismaService } from '../../database/prisma.service';

@Public()
@Controller()
export class CmsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('cms/home')
  async getHomeData() {
    const [destinations, featuredHotels, weddingVenues, blogs] = await Promise.all([
      this.prisma.destination.findMany({
        where: { isFeatured: true },
        orderBy: { displayOrder: 'asc' },
        take: 6,
      }),
      this.prisma.hotel.findMany({
        where: { approvalStatus: ApprovalStatus.APPROVED, isVisible: true, isFeatured: true, deletedAt: null },
        take: 6,
        include: {
          destination: { select: { name: true, slug: true } },
          images: { orderBy: { isCover: 'desc' }, take: 1 },
        },
      }),
      this.prisma.weddingVenue.findMany({
        where: { isFeatured: true },
        take: 4,
        include: { destination: { select: { name: true, slug: true } } },
      }),
      this.prisma.blog.findMany({
        where: { isPublished: true },
        orderBy: { publishedAt: 'desc' },
        take: 3,
      }),
    ]);

    return {
      success: true,
      data: { destinations, featuredHotels, weddingVenues, blogs },
    };
  }

  @Get('seo/:pageKey')
  async getSeo(@Param('pageKey') pageKey: string) {
    const seo = await this.prisma.sEOSetting.findUnique({ where: { pageKey } });
    return { success: true, data: seo };
  }

  @Get('health')
  health() {
    return {
      success: true,
      service: 'travel-mitra-api',
      timestamp: new Date().toISOString(),
    };
  }
}
