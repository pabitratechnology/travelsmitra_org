import { Body, Controller, Delete, Param, Patch, Post, Put } from '@nestjs/common';
import { RoleName, RoomCategory } from '../../common/constants/enums';
import { Roles } from '../../decorators/roles.decorator';
import { AuthenticatedUser, CurrentUser } from '../../decorators/current-user.decorator';
import { RoomTypesService } from './room-types.service';

@Roles(RoleName.HOTEL_PARTNER, RoleName.ADMIN, RoleName.SUPER_ADMIN)
@Controller('room-types')
export class RoomTypesController {
  constructor(private readonly roomTypesService: RoomTypesService) {}

  @Post()
  create(
    @Body()
    dto: {
      hotelId: string;
      name: string;
      category: RoomCategory;
      description: string;
      maxAdults: number;
      maxChildren?: number;
      bedConfiguration: string;
      sizeSqFt?: number;
      amenities?: string[];
      weekdayPrice: number;
      weekendPrice: number;
      extraGuestCharge?: number;
      totalInventory?: number;
    },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.roomTypesService.create(dto, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body()
    dto: {
      name?: string;
      category?: RoomCategory;
      description?: string;
      weekdayPrice?: number;
      weekendPrice?: number;
      extraGuestCharge?: number;
      totalInventory?: number;
      maxAdults?: number;
      maxChildren?: number;
      bedConfiguration?: string;
      sizeSqFt?: number;
      amenities?: string[];
      isActive?: boolean;
    },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.roomTypesService.update(id, dto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.roomTypesService.remove(id, user);
  }

  @Put(':roomTypeId/inventory')
  upsertInventory(
    @Param('roomTypeId') roomTypeId: string,
    @Body() body: { date: string; totalUnits: number; availableUnits: number; isBlocked?: boolean },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.roomTypesService.upsertInventory(roomTypeId, body, user);
  }
}
