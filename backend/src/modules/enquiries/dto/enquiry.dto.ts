import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EnquiryType, LeadStatus } from '../../../common/constants/enums';

export class CreateHotelEnquiryDto {
  @IsString()
  @IsOptional()
  destinationId?: string;

  @IsString()
  @IsOptional()
  destinationText?: string;

  @IsString()
  @IsOptional()
  hotelId?: string;

  @IsDateString()
  checkInDate: string;

  @IsDateString()
  checkOutDate: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  adults: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  children?: number = 0;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  roomsRequested: number;

  @IsString()
  @IsNotEmpty()
  contactName: string;

  @IsEmail()
  contactEmail: string;

  @IsString()
  @IsNotEmpty()
  contactPhone: string;

  @IsString()
  @IsOptional()
  specialRequirements?: string;

  @IsEnum(EnquiryType)
  @IsOptional()
  type?: EnquiryType;
}

export class CreateWeddingEnquiryDto {
  @IsString()
  @IsNotEmpty()
  contactName: string;

  @IsEmail()
  contactEmail: string;

  @IsString()
  @IsNotEmpty()
  contactPhone: string;

  @IsString()
  @IsOptional()
  destinationId?: string;

  @IsString()
  @IsNotEmpty()
  destinationText: string;

  @IsString()
  @IsOptional()
  weddingVenueId?: string;

  @IsString()
  @IsOptional()
  eventDateRange?: string;

  @Type(() => Number)
  @IsInt()
  @Min(10)
  guestCount: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  weddingDays?: number = 2;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  approximateBudget?: number;

  @IsBoolean()
  @IsOptional()
  needsAccommodation?: boolean = false;

  @IsBoolean()
  @IsOptional()
  needsCatering?: boolean = false;

  @IsBoolean()
  @IsOptional()
  needsDecoration?: boolean = false;

  @IsBoolean()
  @IsOptional()
  needsPhotography?: boolean = false;

  @IsString()
  @IsOptional()
  specialRequirements?: string;
}

export class CreateBanquetEnquiryDto {
  @IsString()
  @IsNotEmpty()
  contactName: string;

  @IsEmail()
  contactEmail: string;

  @IsString()
  @IsNotEmpty()
  contactPhone: string;

  @IsString()
  @IsOptional()
  banquetId?: string;

  @IsString()
  @IsOptional()
  hotelId?: string;

  @IsString()
  @IsOptional()
  destinationText?: string;

  @IsString()
  @IsOptional()
  eventDateRange?: string;

  @Type(() => Number)
  @IsInt()
  @Min(10)
  guestCount: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @IsOptional()
  approximateBudget?: number;

  @IsString()
  @IsOptional()
  specialRequirements?: string;
}

export class UpdateEnquiryCrmDto {
  @IsEnum(LeadStatus)
  @IsOptional()
  leadStatus?: LeadStatus;

  @IsString()
  @IsOptional()
  assignedStaffId?: string;

  @IsDateString()
  @IsOptional()
  followUpDate?: string;

  @IsString()
  @IsOptional()
  internalNotes?: string;
}

export class CreateLeadActivityDto {
  @IsString()
  @IsNotEmpty()
  activityType: string;

  @IsString()
  @IsNotEmpty()
  summary: string;
}

export class CreateSupportTicketDto {
  @IsString()
  @IsNotEmpty()
  contactName: string;

  @IsEmail()
  contactEmail: string;

  @IsString()
  @IsNotEmpty()
  contactPhone: string;

  @IsString()
  @IsNotEmpty()
  category: string;

  @IsString()
  @IsOptional()
  priority?: string = 'NORMAL';

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsOptional()
  businessName?: string;

  @IsString()
  @IsOptional()
  hotelId?: string;

  @IsString()
  @IsOptional()
  hotelName?: string;
}

export class ReplySupportTicketDto {
  @IsString()
  @IsNotEmpty()
  message: string;

  @IsEnum(LeadStatus)
  @IsOptional()
  leadStatus?: LeadStatus;
}
