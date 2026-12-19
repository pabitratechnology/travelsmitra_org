import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { RoleName, RoomCategory } from '../../common/constants/enums';
import { PrismaService } from '../../database/prisma.service';
import { AuthenticatedUser } from '../../decorators/current-user.decorator';

@Injectable()
export class RoomTypesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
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
    user: AuthenticatedUser,
  ) {
    const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
    if (!hotel) throw new NotFoundException('Hotel not found.');
    if (user.role === RoleName.HOTEL_PARTNER && hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('You can only add rooms to your own properties.');
    }

    const roomType = await this.prisma.roomType.create({
      data: {
        hotelId: dto.hotelId,
        name: dto.name,
        category: dto.category,
        description: dto.description,
        maxAdults: dto.maxAdults,
        maxChildren: dto.maxChildren ?? 1,
        bedConfiguration: dto.bedConfiguration,
        sizeSqFt: dto.sizeSqFt,
        amenities: JSON.stringify(dto.amenities ?? []),
        weekdayPrice: dto.weekdayPrice,
        weekendPrice: dto.weekendPrice,
        extraGuestCharge: dto.extraGuestCharge ?? 0,
        totalInventory: dto.totalInventory ?? 5,
      },
    });
    return { success: true, data: roomType };
  }

  async update(
    id: string,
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
    user: AuthenticatedUser,
  ) {
    const rt = await this.prisma.roomType.findUnique({
      where: { id },
      include: { hotel: { select: { partnerId: true } } },
    });
    if (!rt) throw new NotFoundException('Room type not found.');
    if (user.role === RoleName.HOTEL_PARTNER && rt.hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('Unauthorized.');
    }

    const updated = await this.prisma.roomType.update({
      where: { id },
      data: {
        ...(dto.name ? { name: dto.name.trim() } : {}),
        ...(dto.category ? { category: dto.category } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.weekdayPrice !== undefined ? { weekdayPrice: Number(dto.weekdayPrice) } : {}),
        ...(dto.weekendPrice !== undefined ? { weekendPrice: Number(dto.weekendPrice) } : {}),
        ...(dto.extraGuestCharge !== undefined ? { extraGuestCharge: Number(dto.extraGuestCharge) } : {}),
        ...(dto.totalInventory !== undefined ? { totalInventory: Number(dto.totalInventory) } : {}),
        ...(dto.maxAdults !== undefined ? { maxAdults: Number(dto.maxAdults) } : {}),
        ...(dto.maxChildren !== undefined ? { maxChildren: Number(dto.maxChildren) } : {}),
        ...(dto.bedConfiguration ? { bedConfiguration: dto.bedConfiguration } : {}),
        ...(dto.sizeSqFt !== undefined ? { sizeSqFt: Number(dto.sizeSqFt) || null } : {}),
        ...(dto.amenities !== undefined ? { amenities: JSON.stringify(dto.amenities) } : {}),
        ...(dto.isActive !== undefined ? { isActive: Boolean(dto.isActive) } : {}),
      },
    });
    return { success: true, message: 'Room category updated.', data: updated };
  }

  async remove(id: string, user: AuthenticatedUser) {
    const rt = await this.prisma.roomType.findUnique({
      where: { id },
      include: {
        hotel: { select: { partnerId: true } },
        _count: { select: { bookings: true } },
      },
    });
    if (!rt) throw new NotFoundException('Room type not found.');
    if (user.role === RoleName.HOTEL_PARTNER && rt.hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('Unauthorized.');
    }

    if ((rt._count?.bookings ?? 0) > 0) {
      await this.prisma.roomType.update({
        where: { id },
        data: { isActive: false },
      });
      return {
        success: true,
        message: 'Room category archived (existing bookings preserved).',
      };
    }

    await this.prisma.roomType.delete({ where: { id } });
    return { success: true, message: 'Room category removed permanently.' };
  }

  async upsertInventory(
    roomTypeId: string,
    body: { date: string; totalUnits: number; availableUnits: number; isBlocked?: boolean },
    user: AuthenticatedUser,
  ) {
    const rt = await this.prisma.roomType.findUnique({
      where: { id: roomTypeId },
      include: { hotel: { select: { partnerId: true } } },
    });
    if (!rt) throw new NotFoundException('Room type not found.');
    if (user.role === RoleName.HOTEL_PARTNER && rt.hotel.partnerId !== user.partnerId) {
      throw new ForbiddenException('Unauthorized.');
    }

    const date = new Date(body.date);
    const inv = await this.prisma.roomInventory.upsert({
      where: { roomTypeId_date: { roomTypeId, date } },
      update: {
        totalUnits: body.totalUnits,
        availableUnits: body.availableUnits,
        isBlocked: body.isBlocked ?? false,
      },
      create: {
        roomTypeId,
        date,
        totalUnits: body.totalUnits,
        availableUnits: body.availableUnits,
        isBlocked: body.isBlocked ?? false,
      },
    });
    return { success: true, data: inv };
  }
}
