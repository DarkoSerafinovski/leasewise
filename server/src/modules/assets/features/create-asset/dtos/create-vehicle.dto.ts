import { IsOptional, IsString, IsNumber } from 'class-validator';
import { FuelType } from 'src/common/entities/vehicles.entity';

export class CreateVehicleDto {
  @IsOptional()
  @IsString()
  make?: string;

  @IsOptional()
  @IsString()
  model?: string;

  @IsOptional()
  @IsNumber()
  production_year?: number;

  @IsOptional()
  @IsString()
  fuel_type?: FuelType;
}
