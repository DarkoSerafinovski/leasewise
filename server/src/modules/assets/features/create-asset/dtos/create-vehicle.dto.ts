import { IsEnum, IsOptional, IsString, IsNumber } from 'class-validator';
import { BodyType, FuelType } from 'src/common/entities/vehicles.entity';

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

  /** Obavezna: po njoj se vozilo crta i filtrira u katalogu. */
  @IsEnum(BodyType, { message: 'Izaberite karoseriju vozila.' })
  body_type!: BodyType;
}
