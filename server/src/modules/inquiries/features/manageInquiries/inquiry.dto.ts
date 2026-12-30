import { Transform, Type } from 'class-transformer';
import {
  Equals,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/** Prazno polje iz forme je isto što i neuneto. */
const TrimToUndefined = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || undefined : value,
  );

export class InquiryTermsDto {
  @IsUUID('all', { message: 'Vozilo nije ispravno izabrano.' })
  assetId!: string;

  @IsUUID('all', { message: 'Ponuda nije ispravno izabrana.' })
  productId!: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'Učešće mora biti broj.' })
  @Min(0, { message: 'Učešće ne može biti manje od 0%.' })
  @Max(99, { message: 'Učešće ne može biti veće od 99%.' })
  downPaymentPct!: number;

  @Type(() => Number)
  @IsInt({ message: 'Rok mora biti ceo broj meseci.' })
  @Min(1, { message: 'Rok mora biti najmanje 1 mesec.' })
  tenureMonths!: number;
}

export class CreateInquiryDto extends InquiryTermsDto {
  /** Iz pregleda koji je kupac video; štiti od slanja promenjenih podataka. */
  @IsString()
  @MaxLength(64)
  fingerprint!: string;

  @Equals(true, { message: 'Za slanje upita je potrebna saglasnost.' })
  consent!: true;

  @IsBoolean()
  includeFinances!: boolean;

  @TrimToUndefined()
  @IsOptional()
  @Matches(/^\+?\d[\d\s/()-]{5,24}$/, {
    message: 'Unesite ispravan broj telefona.',
  })
  phone?: string;

  @TrimToUndefined()
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'Poruka može imati najviše 500 znakova.' })
  message?: string;
}
