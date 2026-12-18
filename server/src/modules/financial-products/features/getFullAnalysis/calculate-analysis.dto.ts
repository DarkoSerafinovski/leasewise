import { IsNumber, IsPositive, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CalculateAnalysisDto {
  @Type(() => Number)
  @IsNumber()
  @IsPositive({ message: 'Cena aseta mora biti pozitivan broj' })
  assetPrice!: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Učešće ne može biti negativno' })
  downPayment!: number;

  @Type(() => Number)
  @IsNumber()
  @IsPositive({ message: 'Broj meseci otplate mora biti pozitivan broj' })
  @IsOptional() // Opcionalno, ako se ne pošalje možemo da fallback-ujemo na max_tenure
  loanTermMonths?: number;
}
