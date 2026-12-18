import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class CreateMaintenanceDto {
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
