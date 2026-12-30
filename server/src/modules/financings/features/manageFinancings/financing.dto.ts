import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ProductType } from 'src/common/entities/financial-product.entity';

/** Operativni lizing nema dug koji se otplaćuje, pa se ne prati. */
export const TRACKED_TYPES = [
  ProductType.CASH_LOAN,
  ProductType.FINANCIAL_LEASE,
] as const;

/** Granice su i u `FinancingForm` na klijentu. */
export class FinancingDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(1, { message: 'Unesite naziv.' })
  @MaxLength(120, { message: 'Naziv može imati najviše 120 znakova.' })
  name!: string;

  @IsIn(TRACKED_TYPES, { message: 'Izaberite kredit ili finansijski lizing.' })
  productType!: ProductType;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Preostali dug mora biti broj.' },
  )
  @Min(100, { message: 'Preostali dug mora biti najmanje 100 €.' })
  @Max(1_000_000, { message: 'Preostali dug može biti najviše 1.000.000 €.' })
  remainingDebt!: number;

  @IsInt({ message: 'Broj preostalih rata mora biti ceo broj.' })
  @Min(1, { message: 'Broj preostalih rata mora biti najmanje 1.' })
  @Max(120, { message: 'Broj preostalih rata može biti najviše 120.' })
  monthsLeft!: number;

  @IsNumber({ maxDecimalPlaces: 3 }, { message: 'Kamata mora biti broj.' })
  @Min(0, { message: 'Kamata ne može biti negativna.' })
  @Max(40, { message: 'Kamata može biti najviše 40%.' })
  annualRatePct!: number;

  /** EURIBOR za koji je vezana promenljiva kamata; bez njega je fiksna. */
  @IsOptional()
  @IsUUID()
  indexRateId?: string | null;

  @IsBoolean()
  emailAlerts!: boolean;
}
