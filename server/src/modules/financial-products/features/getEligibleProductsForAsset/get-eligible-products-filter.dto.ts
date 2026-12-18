import {
  IsOptional,
  IsString,
  IsNumber,
  IsUUID,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProductType } from '../../../../common/entities/financial-product.entity';

export class GetEligibleProductsFilterDto {
  @IsOptional()
  @IsEnum(ProductType)
  productType?: ProductType;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsUUID()
  providerId?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxDownPaymentPct?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxTenureMonths?: number;
}
