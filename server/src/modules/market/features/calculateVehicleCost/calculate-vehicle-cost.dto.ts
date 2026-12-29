import { FuelType } from 'src/common/entities/vehicles.entity';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

export class CalculateVehicleCostDto {
  @IsNumber({}, { message: 'Cena vozila: unesite broj od 1.000 do 1.000.000.' })
  @Min(1000, { message: 'Cena vozila: unesite broj od 1.000 do 1.000.000.' })
  @Max(1000000, { message: 'Cena vozila: unesite broj od 1.000 do 1.000.000.' })
  price!: number;

  @IsInt({ message: 'Starost vozila: unesite ceo broj od 0 do 30.' })
  @Min(0, { message: 'Starost vozila: unesite ceo broj od 0 do 30.' })
  @Max(30, { message: 'Starost vozila: unesite ceo broj od 0 do 30.' })
  vehicleAgeYears!: number;

  @IsNumber(
    {},
    { message: 'Godišnja kilometraža: unesite broj od 1.000 do 100.000.' },
  )
  @Min(1000, {
    message: 'Godišnja kilometraža: unesite broj od 1.000 do 100.000.',
  })
  @Max(100000, {
    message: 'Godišnja kilometraža: unesite broj od 1.000 do 100.000.',
  })
  annualKm!: number;

  @IsInt({ message: 'Period u mesecima: unesite ceo broj od 12 do 84.' })
  @Min(12, { message: 'Period u mesecima: unesite ceo broj od 12 do 84.' })
  @Max(84, { message: 'Period u mesecima: unesite ceo broj od 12 do 84.' })
  months!: number;

  @IsNumber({}, { message: 'Učešće u procentima: unesite broj od 0 do 90.' })
  @Min(0, { message: 'Učešće u procentima: unesite broj od 0 do 90.' })
  @Max(90, { message: 'Učešće u procentima: unesite broj od 0 do 90.' })
  downPaymentPct!: number;

  @IsEnum(FuelType, { message: 'Izaberite vrstu goriva.' })
  fuelType!: FuelType;

  @IsOptional()
  @IsNumber({}, { message: 'Potrošnja: unesite broj od 0 do 60.' })
  @Min(0, { message: 'Potrošnja: unesite broj od 0 do 60.' })
  @Max(60, { message: 'Potrošnja: unesite broj od 0 do 60.' })
  consumptionPer100Km?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Cena goriva ili struje: unesite broj od 0 do 10.' })
  @Min(0, { message: 'Cena goriva ili struje: unesite broj od 0 do 10.' })
  @Max(10, { message: 'Cena goriva ili struje: unesite broj od 0 do 10.' })
  energyPrice?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Cena servisa: unesite broj od 0 do 50.000.' })
  @Min(0, { message: 'Cena servisa: unesite broj od 0 do 50.000.' })
  @Max(50000, { message: 'Cena servisa: unesite broj od 0 do 50.000.' })
  annualMaintenance?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Cena guma: unesite broj od 0 do 20.000.' })
  @Min(0, { message: 'Cena guma: unesite broj od 0 do 20.000.' })
  @Max(20000, { message: 'Cena guma: unesite broj od 0 do 20.000.' })
  annualTires?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Cena registracije: unesite broj od 0 do 20.000.' })
  @Min(0, { message: 'Cena registracije: unesite broj od 0 do 20.000.' })
  @Max(20000, { message: 'Cena registracije: unesite broj od 0 do 20.000.' })
  annualRegistration?: number;

  @IsOptional()
  @IsNumber(
    {},
    { message: 'Cena kasko osiguranja: unesite broj od 0 do 50.000.' },
  )
  @Min(0, { message: 'Cena kasko osiguranja: unesite broj od 0 do 50.000.' })
  @Max(50000, {
    message: 'Cena kasko osiguranja: unesite broj od 0 do 50.000.',
  })
  annualKasko?: number;

  @IsOptional()
  @IsNumber(
    {},
    { message: 'Vrednost na kraju: unesite broj od 0 do 1.000.000.' },
  )
  @Min(0, { message: 'Vrednost na kraju: unesite broj od 0 do 1.000.000.' })
  @Max(1000000, {
    message: 'Vrednost na kraju: unesite broj od 0 do 1.000.000.',
  })
  residualValue?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Kamata kredita: unesite broj od 0 do 40.' })
  @Min(0, { message: 'Kamata kredita: unesite broj od 0 do 40.' })
  @Max(40, { message: 'Kamata kredita: unesite broj od 0 do 40.' })
  loanRatePct?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Kamata lizinga: unesite broj od 0 do 40.' })
  @Min(0, { message: 'Kamata lizinga: unesite broj od 0 do 40.' })
  @Max(40, { message: 'Kamata lizinga: unesite broj od 0 do 40.' })
  financialLeaseRatePct?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Trošak obrade: unesite broj od 0 do 10.' })
  @Min(0, { message: 'Trošak obrade: unesite broj od 0 do 10.' })
  @Max(10, { message: 'Trošak obrade: unesite broj od 0 do 10.' })
  processingFeePct?: number;

  @IsOptional()
  @IsNumber(
    {},
    { message: 'Rata operativnog lizinga: unesite broj od 0 do 50.000.' },
  )
  @Min(0, { message: 'Rata operativnog lizinga: unesite broj od 0 do 50.000.' })
  @Max(50000, {
    message: 'Rata operativnog lizinga: unesite broj od 0 do 50.000.',
  })
  operatingLeaseMonthly?: number;

  @IsOptional()
  @IsNumber(
    {},
    { message: 'Učešće za operativni lizing: unesite broj od 0 do 1.000.000.' },
  )
  @Min(0, {
    message: 'Učešće za operativni lizing: unesite broj od 0 do 1.000.000.',
  })
  @Max(1000000, {
    message: 'Učešće za operativni lizing: unesite broj od 0 do 1.000.000.',
  })
  operatingLeaseDownPayment?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Očekivani prinos: unesite broj od 0 do 20.' })
  @Min(0, { message: 'Očekivani prinos: unesite broj od 0 do 20.' })
  @Max(20, { message: 'Očekivani prinos: unesite broj od 0 do 20.' })
  investmentReturnPct?: number;

  @IsOptional()
  @IsBoolean({ message: 'Oznaka uključenih usluga mora biti da ili ne.' })
  operatingLeaseIncludesServices?: boolean;
}
