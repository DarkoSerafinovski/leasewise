import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { InvestmentPortfolio } from '../../../../common/entities/investment-portfolio.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class CalculatePortfolioReturnHandler {
  constructor(
    @InjectRepository(InvestmentPortfolio)
    private readonly portfolioRepo: Repository<InvestmentPortfolio>,
  ) {}

  async execute(
    portfolioId: string,
  ): Promise<{ expectedAnnualReturn: number; breakdown: any[] }> {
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

    const breakdown: Array<{
      ticker: string;
      name: string;
      allocation_pct: number;
      yield_used: number;
    }> = [];

    // 2. Računamo ponderisani prosek prinosa
    for (const comp of portfolio.compositions) {
      const allocation = Number(comp.allocation_pct); // npr. 50 (%)
      const yields = comp.instrument?.yields;

      // Možemo da koristimo avg_yield_5y kao standardnu referencu, ili da biramo po želji
      const instrumentYield = yields ? Number(yields.avg_yield_5y) : 0;

      weightedSum += allocation * instrumentYield;
      totalAllocation += allocation;

      breakdown.push({
        ticker: comp.instrument.ticker,
        name: comp.instrument.name,
        allocation_pct: allocation,
        yield_used: instrumentYield,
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
