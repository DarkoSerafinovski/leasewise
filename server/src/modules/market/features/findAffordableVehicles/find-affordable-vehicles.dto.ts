import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

const SAVINGS = 'Ušteđevina: unesite broj od 0 do 1.000.000.';
const MONTHLY = 'Mesečni iznos: unesite broj od 0 do 20.000.';
const MONTHS = 'Rok u mesecima: unesite ceo broj od 12 do 84.';
const INCOME = 'Mesečna primanja: unesite broj od 0 do 100.000.000.';
const DEBT = 'Postojeće rate: unesite broj od 0 do 100.000.000.';
const RETURN = 'Očekivani prinos: unesite broj od 0 do 15.';

export class FindAffordableVehiclesDto {
  @IsNumber({}, { message: SAVINGS })
  @Min(0, { message: SAVINGS })
  @Max(1_000_000, { message: SAVINGS })
  savings!: number;

  @IsNumber({}, { message: MONTHLY })
  @Min(0, { message: MONTHLY })
  @Max(20_000, { message: MONTHLY })
  monthlyBudget!: number;

  @IsInt({ message: MONTHS })
  @Min(12, { message: MONTHS })
  @Max(84, { message: MONTHS })
  months!: number;

  @IsNumber({}, { message: RETURN })
  @Min(0, { message: RETURN })
  @Max(15, { message: RETURN })
  annualReturnPct!: number;

  @IsBoolean({ message: 'Izaberite da li dolazi u obzir i zakup.' })
  includeRental!: boolean;

  /** Bez primanja (ili uz 0) zaduženost se ne proverava. */
  @IsOptional()
  @IsNumber({}, { message: INCOME })
  @Min(0, { message: INCOME })
  @Max(100_000_000, { message: INCOME })
  monthlyIncome?: number;

  @IsOptional()
  @IsNumber({}, { message: DEBT })
  @Min(0, { message: DEBT })
  @Max(100_000_000, { message: DEBT })
  monthlyDebt?: number;

  /** Firmama se umesto granice ponude gleda pokrivenost rata (DSCR). */
  @IsOptional()
  @IsBoolean({ message: 'Polje isBusiness mora biti true ili false.' })
  isBusiness?: boolean;
}
