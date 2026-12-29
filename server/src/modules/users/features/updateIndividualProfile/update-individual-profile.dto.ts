import {
  IsBoolean,
  IsNumber,
  IsEnum,
  IsDate,
  IsNotEmpty,
  Min,
  ValidateIf,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateIndividualDto {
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

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Spoljni mesečni dug mora biti broj' },
  )
  @Min(0)
  external_monthly_debt!: number;

  /** `null` briše podatak. */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Ušteđevina mora biti broj' })
  @Min(0, { message: 'Ušteđevina ne može biti negativna' })
  savings?: number | null;

  @ValidateIf((o: { credit_limits?: number }) => o.credit_limits !== undefined)
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Limiti kartica i minusa moraju biti broj' },
  )
  @Min(0, { message: 'Limiti kartica i minusa ne mogu biti negativni' })
  credit_limits?: number;
}
