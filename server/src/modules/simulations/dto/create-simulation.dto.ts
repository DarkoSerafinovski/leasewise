import {
  IsString,
  IsNotEmpty,
  IsNumber,
  Min,
  Max,
  IsOptional,
  IsInt,
  IsEnum,
  IsBoolean,
} from 'class-validator';
import { MAX_TRANSACTION_FEE_PCT } from 'src/common/finance/investment-account';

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

  /** Provizija na kupovinu i prodaju ulaganja u procentima (podrazumevano 0,5). */
  @IsOptional()
  @IsNumber({}, { message: 'Provizija mora biti broj.' })
  @Min(0, { message: 'Provizija ne može biti negativna.' })
  @Max(MAX_TRANSACTION_FEE_PCT, {
    message: `Provizija ne može biti veća od ${MAX_TRANSACTION_FEE_PCT}%.`,
  })
  transactionFeePct?: number;

  // --- Samo za firme, nije obavezno ---

  /** Koliko novac uložen u sopstveni posao donosi godišnje, pre poreza. */
  @IsOptional()
  @IsNumber({}, { message: 'Zarada posla mora biti broj.' })
  @Min(0, { message: 'Zarada posla ne može biti negativna.' })
  @Max(100, { message: 'Zarada posla ne može biti veća od 100% godišnje.' })
  businessReturnPct?: number;

  /** Mesečna zarada vozila posle goriva i plate vozača, u EUR. */
  @IsOptional()
  @IsNumber({}, { message: 'Zarada vozila mora biti broj.' })
  @Min(0, { message: 'Zarada vozila ne može biti negativna.' })
  @Max(100_000, { message: 'Zarada vozila je previsoka.' })
  vehicleMonthlyIncome?: number;

  // --- Korak 2B: analiza rizika (samo za self-funding, opciono) ---

  /** Dodaje `riskAnalysis` (Monte Carlo + stres testovi) u self-funding rezultat. */
  @IsOptional()
  @IsBoolean({ message: 'includeRiskAnalysis mora biti true ili false.' })
  includeRiskAnalysis?: boolean;

  @IsOptional()
  @IsInt({ message: 'Broj Monte Carlo iteracija mora biti ceo broj.' })
  @Min(100, { message: 'Monte Carlo zahteva najmanje 100 iteracija.' })
  @Max(10000, { message: 'Monte Carlo dozvoljava najviše 10000 iteracija.' })
  monteCarloIterations?: number;

  /** Seed za reproducibilne rezultate (podrazumevano 42). */
  @IsOptional()
  @IsInt({ message: 'Seed mora biti ceo broj.' })
  @Min(0, { message: 'Seed ne može biti negativan.' })
  @Max(2147483647, { message: 'Seed je prevelik.' })
  monteCarloSeed?: number;
}
