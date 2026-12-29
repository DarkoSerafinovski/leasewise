import {
  IsNumber,
  IsBoolean,
  IsOptional,
  Min,
  ValidateIf,
} from 'class-validator';

export class UpdateBusinessDto {
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Godišnji prihod mora biti broj' },
  )
  @IsOptional()
  @Min(0, { message: 'Godišnji prihod ne može biti negativan' })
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

  @IsBoolean({ message: 'Sistem PDV-a mora biti true ili false' })
  @IsOptional()
  is_tax_payer?: boolean;

  /** Može biti negativna (gubitak); `null` briše podatak. */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Neto dobit mora biti broj' })
  net_profit?: number | null;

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
