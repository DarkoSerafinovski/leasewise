import { IsInt, IsNumber, Max, Min } from 'class-validator';

const PRICE = 'Cena vozila: unesite broj od 1.000 do 1.000.000.';
const AGE = 'Starost vozila: unesite ceo broj od 0 do 30.';
const DOWN_PAYMENT = 'Učešće u procentima: unesite broj od 0 do 90.';
const MONTHS = 'Rok u mesecima: unesite ceo broj od 12 do 84.';

/** Iste granice su i u `client/features/partner-page/page-terms.ts`. */
export class PageOffersDto {
  @IsNumber({}, { message: PRICE })
  @Min(1000, { message: PRICE })
  @Max(1000000, { message: PRICE })
  price!: number;

  @IsInt({ message: AGE })
  @Min(0, { message: AGE })
  @Max(30, { message: AGE })
  vehicleAgeYears!: number;

  @IsNumber({}, { message: DOWN_PAYMENT })
  @Min(0, { message: DOWN_PAYMENT })
  @Max(90, { message: DOWN_PAYMENT })
  downPaymentPct!: number;

  @IsInt({ message: MONTHS })
  @Min(12, { message: MONTHS })
  @Max(84, { message: MONTHS })
  months!: number;
}
