import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { expectedAnnualReturnPct } from 'src/common/finance/expected-return';
import {
  buildCorrelationModel,
  portfolioVolatilityPct,
} from 'src/common/finance/monte-carlo';
import { calculatePortfolioRiskScore } from 'src/common/finance/suitability';
import { In, Repository } from 'typeorm';
import { PreviewPortfolioDto } from './preview-portfolio.dto';

export interface PortfolioPreview {
  expectedAnnualReturnPct: number;
  annualVolatilityPct: number;
  /** Rizik na skali 0-1, uporediv sa `risk_tolerances.max_risk_score`. */
  riskScore: number | null;
}

const round2 = (value: number) => Math.round(value * 100) / 100;

@Injectable()
export class PreviewPortfolioHandler {
  constructor(
    @InjectRepository(MarketInstrument)
    private readonly instrumentRepo: Repository<MarketInstrument>,
    @InjectRepository(MarketCorrelation)
    private readonly correlationRepo: Repository<MarketCorrelation>,
  ) {}

  async execute({
    compositions,
  }: PreviewPortfolioDto): Promise<PortfolioPreview> {
    const ids = [...new Set(compositions.map((c) => c.instrument_id))];
    const [found, correlations] = await Promise.all([
      this.instrumentRepo.find({
        where: { id: In(ids) },
        relations: ['yields'],
      }),
      this.correlationRepo.find({
        where: { instrument_a_id: In(ids), instrument_b_id: In(ids) },
      }),
    ]);

    const instruments = ids.map((id) => {
      const instrument = found.find((i) => i.id === id);
      if (!instrument) throw new EntityNotFoundException('Instrument', id);
      return {
        id,
        asset_class: instrument.asset_class,
        allocationPct: compositions
          .filter((c) => c.instrument_id === id)
          .reduce((sum, c) => sum + c.allocation_pct, 0),
        expectedAnnualReturnPct: expectedAnnualReturnPct(instrument.yields),
        annualVolatilityPct: Number(instrument.yields?.standard_deviation ?? 0),
      };
    });

    const total = instruments.reduce((sum, i) => sum + i.allocationPct, 0);
    const { matrix } = buildCorrelationModel(
      instruments,
      correlations.map((c) => ({
        a: c.instrument_a_id,
        b: c.instrument_b_id,
        coefficient: Number(c.correlation_coefficient),
      })),
    );

    return {
      expectedAnnualReturnPct: round2(
        instruments.reduce(
          (sum, i) => sum + i.allocationPct * i.expectedAnnualReturnPct,
          0,
        ) / total,
      ),
      annualVolatilityPct: round2(portfolioVolatilityPct(instruments, matrix)),
      riskScore: calculatePortfolioRiskScore(
        instruments.map(({ asset_class, allocationPct }) => ({
          asset_class,
          allocation_pct: allocationPct,
        })),
      ),
    };
  }
}
