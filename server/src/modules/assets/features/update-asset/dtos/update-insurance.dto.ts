import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { InsuranceType } from 'src/common/entities/insurance.entity';
import { Type } from 'class-transformer';

export class UpdateInsuranceDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsNotEmpty()
  @IsString()
  insurance_type!: InsuranceType;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  annual_premium!: number;
}
