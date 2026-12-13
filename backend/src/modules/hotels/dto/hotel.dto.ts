import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApprovalStatus, PropertyCategory } from '../../../common/constants/enums';

export class FilterHotelsDto {
  @IsString()
  @IsOptional()
  search?: string;

  @IsString()
  @IsOptional()
  destination?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsEnum(PropertyCategory)
  @IsOptional()
  category?: PropertyCategory;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  @IsOptional()
  starRating?: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  minPrice?: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  maxPrice?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  guests?: number;

  @IsString()
  @IsOptional()
  facilities?: string; // comma-separated

  @IsString()
  @IsOptional()
  weddingOnly?: string;

  @IsString()
  @IsOptional()
  sort?: 'featured' | 'price_asc' | 'price_desc' | 'rating_desc' | 'newest';

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  limit?: number = 30;
}

export class CreateHotelDto {
  @IsString()
  destinationId: string;

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  tagline?: string;

  @IsString()
  description: string;

  @IsEnum(PropertyCategory)
  category: PropertyCategory;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5)
  starRating: number;

  @IsString()
  address: string;

  @IsString()
  city: string;

  @IsString()
  state: string;

  @IsString()
  pinCode: string;

  @IsString()
  @IsOptional()
  country?: string;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  latitude?: number;

  @Type(() => Number)
  @IsNumber()
  @IsOptional()
  longitude?: number;

  @IsString()
  @IsOptional()
  contactEmail?: string;

  @IsString()
  @IsOptional()
  contactPhone?: string;

  @IsString()
  @IsOptional()
  checkInTime?: string;

  @IsString()
  @IsOptional()
  checkOutTime?: string;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  startingPrice?: number;

  @IsString()
  @IsOptional()
  policies?: string;

  @IsString()
  @IsOptional()
  cancellationPolicy?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  nearbyAttractions?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  facilities?: string[];

  @IsBoolean()
  @IsOptional()
  hasWeddingFacilities?: boolean;

  @IsBoolean()
  @IsOptional()
  hasBanquetFacilities?: boolean;
}

export class UpdateHotelApprovalDto {
  @IsEnum(ApprovalStatus)
  approvalStatus: ApprovalStatus;

  @IsBoolean()
  @IsOptional()
  isFeatured?: boolean;

  @IsBoolean()
  @IsOptional()
  isVisible?: boolean;

  @IsString()
  @IsOptional()
  approvalNotes?: string;
}
