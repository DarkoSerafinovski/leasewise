import { IsNotEmpty, IsNumber, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class EvaluateCreditDto {
  @IsNotEmpty({ message: 'ID proizvoda je obavezan.' })
  @IsUUID('4', { message: 'ID proizvoda mora biti validan UUID.' })
  productId!: string;

  @IsNotEmpty({ message: 'Traženi iznos je obavezan.' })
  @IsNumber()
  @Min(1, { message: 'Iznos mora biti veći od 0.' })
  @Type(() => Number)
  requestedAmount!: number;

  @IsNotEmpty({ message: 'Iznos učešća je obavezan.' })
  @IsNumber()
  @Min(0, { message: 'Učešće ne može biti negativno.' })
  @Type(() => Number)
  downPaymentAmount!: number;

  @IsNotEmpty({ message: 'Broj rata (period otplate) je obavezan.' })
  @IsNumber()
  @Min(1, { message: 'Period otplate mora biti najmanje 1 mesec.' })
  @Type(() => Number)
  tenureMonths!: number;
}
