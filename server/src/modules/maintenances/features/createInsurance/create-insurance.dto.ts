import { IsEnum, IsNotEmpty, IsNumber, IsUUID, Min } from 'class-validator';
import { InsuranceType } from 'src/common/entities/insurance.entity';

export class CreateInsuranceDto {
  @IsUUID('4', { message: 'Asset ID mora biti validan UUID.' })
  @IsNotEmpty({ message: 'Asset ID je obavezan.' })
  asset_id!: string;

  @IsEnum(InsuranceType)
  @IsNotEmpty({ message: 'Tip osiguranja je obavezan.' })
  insurance_type!: InsuranceType;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Godišnja premija mora biti broj.' },
  )
  @Min(0, { message: 'Godišnja premija ne može biti negativna.' })
  @IsNotEmpty()
  annual_premium!: number;
}
