import { IsString, IsEnum, IsNumber, IsOptional, IsDateString, Min, Max, Matches, MinLength, MaxLength, IsIn } from 'class-validator';
import { DiscountType } from '../../domain/entities/PromotionCode';
import { PromotionCodeStatusValue } from '../../domain/value-objects/PromotionCodeStatus';

export class CreatePromotionCodeDTO {
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[A-Z0-9_-]+$/, { message: 'Code must contain only uppercase letters, numbers, hyphens, and underscores' })
  code!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(500)
  description!: string;

  @IsEnum(DiscountType)
  discountType!: DiscountType;

  @IsNumber()
  @Min(0)
  @Max(100)
  discountValue!: number;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(PromotionCodeStatusValue))
  status?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  maxUses?: number;

  @IsOptional()
  @IsDateString()
  validFrom?: Date;

  @IsOptional()
  @IsDateString()
  validUntil?: Date;
}

export class UpdatePromotionCodeDTO {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[A-Z0-9_-]+$/, { message: 'Code must contain only uppercase letters, numbers, hyphens, and underscores' })
  code?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsEnum(DiscountType)
  discountType?: DiscountType;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  discountValue?: number;

  @IsOptional()
  @IsString()
  @IsIn(Object.values(PromotionCodeStatusValue))
  status?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  maxUses?: number;

  @IsOptional()
  @IsDateString()
  validFrom?: Date;

  @IsOptional()
  @IsDateString()
  validUntil?: Date;
}

export class PromotionCodeResponseDTO {
  id!: string;
  code!: string;
  description!: string;
  discountType!: DiscountType;
  discountValue!: number;
  status!: string;
  maxUses?: number;
  currentUses!: number;
  validFrom?: Date;
  validUntil?: Date;
  createdBy!: string;
  createdAt!: Date;
  updatedAt!: Date;
}

export class PromotionCodeFiltersDTO {
  status?: string;
  createdBy?: string;
  code?: string;
  limit?: number;
  offset?: number;
}

