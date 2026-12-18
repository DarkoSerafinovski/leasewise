import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class UpdateMaintenanceDto {
  @IsOptional()
  @IsString()
  id?: string;

  @IsNotEmpty()
  @IsNumber()
  maintenance_type_id!: number;

  @IsNotEmpty()
  @IsNumber()
  frequency_months!: number;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  estimated_cost!: number;
}
