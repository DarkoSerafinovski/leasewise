import { IsNumber, IsBoolean, IsOptional, Min } from 'class-validator';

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
}
