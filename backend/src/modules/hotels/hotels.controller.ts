import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomBytes } from 'crypto';
import { RoleName } from '../../common/constants/enums';
import { Public } from '../../decorators/public.decorator';
import { Roles } from '../../decorators/roles.decorator';
import { AuthenticatedUser, CurrentUser } from '../../decorators/current-user.decorator';
import { HotelsService } from './hotels.service';
import { CreateHotelDto, FilterHotelsDto, UpdateHotelApprovalDto } from './dto/hotel.dto';
import { resolveUploadedImageUrl } from '../../common/utils/cloudinary.util';

@Controller('hotels')
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Public()
  @Get()
  findAll(@Query() query: FilterHotelsDto) {
    return this.hotelsService.findPublicHotels(query);
  }

  @Public()
  @Get('destinations')
  listDestinations() {
    return this.hotelsService.listDestinations();
  }

  @Public()
  @Get('reviews/recent')
  listRecentReviews() {
    return this.hotelsService.listRecentReviews();
  }

  @Public()
  @Post(':hotelId/reviews')
  createReview(
    @Param('hotelId') hotelId: string,
    @Body() body: { authorName: string; rating: number; title?: string; comment: string; source?: string },
  ) {
    return this.hotelsService.createReview(hotelId, body);
  }

  @Get('wishlist/my')
  getMyWishlist(@CurrentUser() user: AuthenticatedUser) {
    return this.hotelsService.getMyWishlist(user.id);
  }

  @Post('wishlist/:hotelId/toggle')
  toggleWishlist(
    @Param('hotelId') hotelId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.toggleWishlist(user.id, hotelId);
  }

  @Public()
  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.hotelsService.findBySlug(slug);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Post()
  create(@Body() dto: CreateHotelDto, @CurrentUser() user: AuthenticatedUser) {
    return this.hotelsService.createHotel(dto, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Get(':id/manage')
  getManageDetail(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.hotelsService.getHotelManageDetail(id, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Patch(':id')
  updateHotel(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.updateHotel(id, body, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Post(':id/images')
  addHotelImage(
    @Param('id') id: string,
    @Body() body: { url: string; altText?: string; isCover?: boolean; displayOrder?: number },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.addHotelImage(id, body, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Patch(':id/images/:imageId')
  updateHotelImage(
    @Param('id') id: string,
    @Param('imageId') imageId: string,
    @Body() body: { isCover?: boolean; altText?: string; displayOrder?: number },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.updateHotelImage(id, imageId, body, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Delete(':id/images/:imageId')
  deleteHotelImage(
    @Param('id') id: string,
    @Param('imageId') imageId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.deleteHotelImage(id, imageId, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Post(':id/images/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => cb(null, process.env.UPLOAD_DIR || './uploads'),
        filename: (_req, file, cb) => {
          const safeExt = extname(file.originalname).toLowerCase() || '.jpg';
          cb(null, `hotel-${Date.now()}-${randomBytes(4).toString('hex')}${safeExt}`);
        },
      }),
      limits: { fileSize: 3 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!/^image\/(jpeg|jpg|png|webp)$/.test(file.mimetype)) {
          return cb(new BadRequestException('Only JPG, PNG, or WEBP images are allowed.'), false);
        }
        cb(null, true);
      },
    }),
  )
  async uploadHotelImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { altText?: string; isCover?: string; displayOrder?: string },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!file) throw new BadRequestException('Please select an image file to upload.');
    const url = await resolveUploadedImageUrl(file, 'hotel-travel-mitra/hotels');
    return this.hotelsService.addHotelImage(
      id,
      {
        url,
        altText: body?.altText || file.originalname,
        isCover: body?.isCover === 'true',
        displayOrder: body?.displayOrder !== undefined ? Number(body.displayOrder) : undefined,
      },
      user,
    );
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Post(':id/seo')
  upsertSeo(
    @Param('id') id: string,
    @Body()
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
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.upsertPropertySeo(id, body, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Post(':id/documents/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => cb(null, process.env.UPLOAD_DIR || './uploads'),
        filename: (_req, file, cb) => {
          const safeExt = extname(file.originalname).toLowerCase() || '.pdf';
          cb(null, `doc-${Date.now()}-${randomBytes(4).toString('hex')}${safeExt}`);
        },
      }),
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!/^(image\/(jpeg|jpg|png|webp)|application\/pdf)$/.test(file.mimetype)) {
          return cb(new BadRequestException('Only PDF, JPG, PNG, or WEBP documents are allowed.'), false);
        }
        cb(null, true);
      },
    }),
  )
  uploadDocument(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { docType?: string },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!file) throw new BadRequestException('Please select a document file to upload.');
    const port = process.env.PORT || 4000;
    const baseUrl = process.env.PUBLIC_API_ORIGIN || `http://localhost:${port}`;
    return this.hotelsService.addHotelDocument(
      id,
      {
        docType: body?.docType || 'GST',
        fileName: file.originalname,
        fileUrl: `${baseUrl}/uploads/${file.filename}`,
      },
      user,
    );
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Patch(':id/documents/:docId/status')
  reviewDocument(
    @Param('id') id: string,
    @Param('docId') docId: string,
    @Body() body: { status: string; notes?: string },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.updateDocumentStatus(id, docId, body, user.id);
  }

  @Roles(RoleName.HOTEL_PARTNER)
  @Post(':id/submit')
  submitForApproval(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.hotelsService.submitForApproval(id, user.partnerId);
  }

  @Public()
  @Get('events/marketplace')
  listEventsMarketplace(
    @Query('city') city?: string,
    @Query('venueType') venueType?: string,
    @Query('minGuests') minGuests?: string,
  ) {
    return this.hotelsService.listEventsMarketplace({
      city,
      venueType,
      minGuests: minGuests ? parseInt(minGuests, 10) : undefined,
    });
  }

  @Public()
  @Get(':id/events')
  getHotelEvents(@Param('id') id: string) {
    return this.hotelsService.getHotelEvents(id);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Put(':id/events/config')
  upsertEventConfig(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.upsertEventConfig(id, body as never, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Post(':id/events/venues')
  createPropertyVenue(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.createPropertyVenue(id, body, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Patch(':id/events/venues/:venueId')
  updatePropertyVenue(
    @Param('id') id: string,
    @Param('venueId') venueId: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.updatePropertyVenue(id, venueId, body, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Delete(':id/events/venues/:venueId')
  deletePropertyVenue(
    @Param('id') id: string,
    @Param('venueId') venueId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.deletePropertyVenue(id, venueId, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Post(':id/events/packages')
  createEventPackage(
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.createEventPackage(id, body, user);
  }

  @Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Delete(':id/events/packages/:packageId')
  deleteEventPackage(
    @Param('id') id: string,
    @Param('packageId') packageId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.deleteEventPackage(id, packageId, user);
  }

  @Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN)
  @Patch(':id/approval')
  updateApproval(
    @Param('id') id: string,
    @Body() dto: UpdateHotelApprovalDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.hotelsService.updateApproval(id, dto, user.id);
  }
}
