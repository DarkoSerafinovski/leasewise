import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InvestmentPortfolio } from '../../../../common/entities/investment-portfolio.entity';
import { expectedAnnualReturnPct } from 'src/common/finance/expected-return';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

export interface PortfolioReturnBreakdownItem {
  /** ID instrumenta (Korak 2B: korelacije za Monte Carlo). */
  instrument_id: string;
  ticker: string;
  name: string;
  /** Klasa instrumenta (Korak 2A: rizik portfolija u odnosu na investicioni profil). */
  asset_class: string;
  allocation_pct: number;
  yield_used: number;
  /** Godišnja standardna devijacija prinosa u % (Korak 2B), 0 ako nema podatka. */
  standard_deviation: number;
}

@Injectable()
export class CalculatePortfolioReturnHandler {
  constructor(
    @InjectRepository(InvestmentPortfolio)
    private readonly portfolioRepo: Repository<InvestmentPortfolio>,
  ) {}

  async execute(portfolioId: string): Promise<{
    expectedAnnualReturn: number;
    breakdown: PortfolioReturnBreakdownItem[];
  }> {
    // 1. Nalazimo portfolio sa svim kompozicijama, instrumentima i njihovim prinosima
    const portfolio = await this.portfolioRepo.findOne({
      where: { id: portfolioId },
      relations: [
        'compositions',
        'compositions.instrument',
        'compositions.instrument.yields',
      ],
    });

    if (!portfolio) {
      throw new EntityNotFoundException('Investicioni portfolio ');
    }

    if (!portfolio.compositions || portfolio.compositions.length === 0) {
      return { expectedAnnualReturn: 0, breakdown: [] };
    }

    let weightedSum = 0;
    let totalAllocation = 0;

    const breakdown: PortfolioReturnBreakdownItem[] = [];

    // 2. Računamo ponderisani prosek prinosa
    for (const comp of portfolio.compositions) {
      const allocation = Number(comp.allocation_pct); // npr. 50 (%)
      const yields = comp.instrument?.yields;

      const instrumentYield = expectedAnnualReturnPct(yields);

      weightedSum += allocation * instrumentYield;
      totalAllocation += allocation;

      breakdown.push({
        instrument_id: comp.instrument.id,
        ticker: comp.instrument.ticker,
        name: comp.instrument.name,
        asset_class: comp.instrument.asset_class,
        allocation_pct: allocation,
        yield_used: instrumentYield,
        standard_deviation: yields ? Number(yields.standard_deviation) : 0,
      });
    }

    // Ako je zbir alokacija veći od 0, delimo sa ukupnom alokacijom (obično je 100%)
    const expectedAnnualReturn =
      totalAllocation > 0 ? weightedSum / totalAllocation : 0;

    return {
      expectedAnnualReturn: Math.round(expectedAnnualReturn * 100) / 100, // Zaokruženo na 2 decimale
      breakdown,
    };
  }
}
