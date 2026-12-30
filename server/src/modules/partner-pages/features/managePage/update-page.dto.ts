import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  MaxLength,
} from 'class-validator';

/** Prazno polje briše vrednost. */
const TrimToNull = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  );

export class UpdatePageDto {
  @Matches(/^#[0-9a-f]{6}$/i, { message: 'Izaberite boju.' })
  color!: string;

  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(80, { message: 'Naslov može imati najviše 80 znakova.' })
  headline?: string | null;

  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(400, { message: 'Opis može imati najviše 400 znakova.' })
  intro?: string | null;

  @TrimToNull()
  @IsOptional()
  @Matches(/^\+?\d[\d\s/()-]{5,23}$/, {
    message: 'Unesite ispravan broj telefona.',
  })
  phone?: string | null;

  @TrimToNull()
  @IsOptional()
  @IsEmail({}, { message: 'Unesite ispravnu email adresu.' })
  @MaxLength(255, { message: 'Email adresa je predugačka.' })
  email?: string | null;

  @TrimToNull()
  @IsOptional()
  @IsString()
  @MaxLength(160, { message: 'Adresa može imati najviše 160 znakova.' })
  address?: string | null;

  @TrimToNull()
  @IsOptional()
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true },
    { message: 'Sajt mora da počinje sa https://' },
  )
  @MaxLength(255, { message: 'Adresa sajta je predugačka.' })
  website?: string | null;

  /** Kuće čije ponude salon prikazuje; kod kuće se zanemaruje. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsUUID(undefined, { each: true, message: 'Izabrana kuća nije ispravna.' })
  offered_provider_ids?: string[];

  @IsBoolean({ message: 'Izaberite da li je strana objavljena.' })
  is_published!: boolean;
}
