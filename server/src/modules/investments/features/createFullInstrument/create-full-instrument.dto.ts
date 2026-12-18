import {
  IsString,
  IsEnum,
  IsNumber,
  IsNotEmpty,
  IsOptional,
  Min,
  Max,
} from 'class-validator';
import { AssetClass } from 'src/common/entities/market-instrument.entity';

export class CreateFullInstrumentDto {
  // --- Polja za MarketInstrument ---

  @IsString()
  @IsNotEmpty()
  ticker!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsEnum(AssetClass)
  @IsNotEmpty()
  asset_class!: AssetClass;

  @IsNumber()
  @Min(0)
  @Max(10)
  @IsOptional()
  expense_ratio_pct!: number;

  // --- Polja za InstrumentYield ---

  @IsNotEmpty({ message: 'avg_yield_5y should not be empty' })
  @IsNumber(
    {},
    {
      message:
        'avg_yield_5y must be a number conforming to the specified constraints',
    },
  )
  avg_yield_5y!: number;

  @IsNotEmpty({ message: 'avg_yield_10y should not be empty' })
  @IsNumber({}, { message: 'avg_yield_10y must be a number...' })
  avg_yield_10y!: number;

  @IsNotEmpty({ message: 'avg_yield_20y should not be empty' })
  @IsNumber({}, { message: 'avg_yield_20y must be a number...' })
  avg_yield_20y!: number;

  @IsNotEmpty({ message: 'standard_deviation should not be empty' })
  @IsNumber()
  @Min(0, { message: 'standard_deviation must not be less than 0' })
  standard_deviation!: number;

  @IsNotEmpty({ message: 'worst_year_drawdown should not be empty' })
  @IsNumber()
  @Max(0, { message: 'worst_year_drawdown must not be greater than 0' }) // Drawdown je obično negativan ili 0
  worst_year_drawdown!: number;
}
