import { Type } from 'class-transformer';
import { IsString, IsNotEmpty, IsNumber } from 'class-validator';
import { InsuranceType } from 'src/common/entities/insurance.entity';

export class CreateInsuranceDto {
  @IsNotEmpty()
  @IsString()
  insurance_type!: InsuranceType;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  annual_premium!: number;
}
