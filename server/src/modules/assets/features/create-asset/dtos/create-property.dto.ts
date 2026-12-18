import { Type } from 'class-transformer';
import { IsOptional, IsString, IsNumber } from 'class-validator';

export class CreatePropertyDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sq_meters?: number;

  @IsOptional()
  @IsString()
  location_zone?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  estimated_monthly_rent?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  annual_property_tax?: number;
}
