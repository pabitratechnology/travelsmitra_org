import { Controller, Get, Param, Query } from '@nestjs/common';
import { VendorCategory, VenueSpaceType, WeddingStyle } from '../../common/constants/enums';
import { Public } from '../../decorators/public.decorator';
import { WeddingsService } from './weddings.service';

@Public()
@Controller()
export class WeddingsController {
  constructor(private readonly weddingsService: WeddingsService) {}

  @Get('wedding-venues')
  listVenues(
    @Query('style') style?: WeddingStyle,
    @Query('destination') destination?: string,
    @Query('minGuests') minGuests?: string,
  ) {
    return this.weddingsService.listVenues({
      style,
      destination,
      minGuests: minGuests ? parseInt(minGuests, 10) : undefined,
    });
  }

  @Get('wedding-venues/:slug')
  getVenue(@Param('slug') slug: string) {
    return this.weddingsService.getVenueBySlug(slug);
  }

  @Get('wedding-planners')
  listPlanners() {
    return this.weddingsService.listPlanners();
  }

  @Get('banquets')
  listBanquets(
    @Query('spaceType') spaceType?: VenueSpaceType,
    @Query('city') city?: string,
  ) {
    return this.weddingsService.listBanquets({ spaceType, city });
  }

  @Get('vendors')
  listVendors(@Query('category') category?: VendorCategory) {
    return this.weddingsService.listVendors(category);
  }
}
