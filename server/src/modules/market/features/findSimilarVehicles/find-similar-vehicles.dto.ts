import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNumber, Max, Min } from 'class-validator';
import { FuelType } from 'src/common/entities/vehicles.entity';

/** Granice su iste kao u `CalculateVehicleCostDto`. */
export class FindSimilarVehiclesDto {
  @Type(() => Number)
  @IsNumber({}, { message: 'Cena vozila: unesite broj od 1.000 do 1.000.000.' })
  @Min(1000, { message: 'Cena vozila: unesite broj od 1.000 do 1.000.000.' })
  @Max(1000000, { message: 'Cena vozila: unesite broj od 1.000 do 1.000.000.' })
  price!: number;

  @Type(() => Number)
  @IsInt({ message: 'Starost vozila: unesite ceo broj od 0 do 30.' })
  @Min(0, { message: 'Starost vozila: unesite ceo broj od 0 do 30.' })
  @Max(30, { message: 'Starost vozila: unesite ceo broj od 0 do 30.' })
  vehicleAgeYears!: number;

  @IsEnum(FuelType, { message: 'Izaberite vrstu goriva.' })
  fuelType!: FuelType;
}
