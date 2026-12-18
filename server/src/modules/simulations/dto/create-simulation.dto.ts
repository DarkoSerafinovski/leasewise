import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  Max,
  IsOptional,
  IsInt,
  IsEnum,
} from 'class-validator';

export enum SimulationTypeEnum {
  FINANCED = 'financed',
  SELF_FUNDING = 'self_funding',
}

export class CreateSimulationDto {
  @IsString()
  @IsNotEmpty()
  assetId!: string;

  @IsString()
  @IsNotEmpty()
  financialProductId!: string;

  @IsString()
  @IsNotEmpty()
  portfolioId!: string;

  @IsNumber()
  @Min(0, { message: 'Učešće ne može biti manje od 0%.' })
  @Max(100, { message: 'Učešće ne može biti već od 100%.' })
  downPaymentPercentage!: number;

  @IsInt({ message: 'Dužina otplate u mesecima mora biti ceo broj.' })
  @Min(1, { message: 'Dužina otplate mora biti najmanje 1 mesec.' })
  loanTermMonths!: number;

  @IsEnum(SimulationTypeEnum, {
    message: 'Tip simulacije mora biti financed ili self_funding.',
  })
  simulationType!: SimulationTypeEnum;

  @IsOptional()
  @IsInt({ message: 'Broj meseci za buffer mora biti ceo broj.' })
  @Min(1, { message: 'Buffer mora biti najmanje 1 mesec.' })
  bufferMonths?: number;
}
