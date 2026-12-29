import {
  IsNotEmpty,
  IsString,
  IsBoolean,
  IsNumber,
  IsDate,
  Matches,
  Min,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsPib } from 'src/common/identifiers/pib';

export class CreateBusinessProfileDto {
  @IsString()
  @IsNotEmpty({ message: 'Naziv kompanije je obavezan' })
  company_name!: string;

  @IsPib({
    message:
      'PIB nije ispravan. Ima 9 cifara, pa proverite da li je neka pogrešna.',
  })
  pib!: string;

  @IsString()
  @Matches(/^\d{8}$/, { message: 'Matični broj mora imati tačno 8 cifara' })
  registration_number!: string;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Godišnji prihod mora biti broj' },
  )
  @IsOptional()
  @Min(0)
  annual_revenue?: number;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'EBITDA mora biti broj' })
  @IsOptional()
  ebitda?: number;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Mesečna dugovanja moraju biti broj' },
  )
  @IsOptional()
  @Min(0, { message: 'Mesečna dugovanja ne mogu biti negativna' })
  external_monthly_debt?: number;

  @IsBoolean({ message: 'is_tax_payer mora biti true ili false' })
  @IsOptional()
  is_tax_payer?: boolean;

  @Type(() => Date)
  @IsDate({ message: 'Datum osnivanja mora biti validan datum' })
  @IsNotEmpty()
  founded_date!: Date;
}
