import {
  IsNotEmpty,
  IsString,
  IsBoolean,
  IsNumber,
  IsEnum,
  IsDate,
  Length,
  Min,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateIndividualProfileDto {
  @IsString()
  @IsNotEmpty({ message: 'Ime je obavezno' })
  first_name!: string;

  @IsString()
  @IsNotEmpty({ message: 'Prezime je obavezno' })
  last_name!: string;

  @IsString()
  @Length(13, 13, { message: 'JMBG mora imati tačno 13 cifara' })
  jmbg!: string;

  @IsEnum(['employed', 'self_employed', 'unemployed'], {
    message:
      'Status zaposlenja mora biti: employed, self_employed ili unemployed',
  })
  employment_status!: string;

  @ValidateIf((o) => o.employment_status !== 'unemployed')
  @Type(() => Date)
  @IsDate({ message: 'Datum početka zaposlenja mora biti validan datum' })
  @IsNotEmpty({ message: 'Datum zaposlenja je obavezan za zaposlena lica' })
  employment_start_date!: Date | null;

  @ValidateIf((o) => o.employment_status !== 'unemployed')
  @IsBoolean({
    message: 'Polje is_permanently_employed mora biti true ili false',
  })
  @IsNotEmpty()
  is_permanently_employed!: boolean | null;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Mesečna primanja moraju biti broj' },
  )
  @Min(0)
  monthly_net_income!: number;

  @Min(0, { message: 'Mesečni dug ne sme biti manji od 0' })
  external_monthly_debt!: number;
}
