import type { Repository } from 'typeorm';
import type { MarketCorrelation } from 'src/common/entities/market-correlations.entity';
import type { MarketInstrument } from 'src/common/entities/market-instrument.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { PreviewPortfolioHandler } from './preview-portfolio.handler';

const instrument = (
  id: string,
  avg: string,
  sd: string,
  asset_class: string,
) => ({
  id,
  asset_class,
  yields: { avg_yield_5y: avg, avg_yield_10y: '12.00', standard_deviation: sd },
});

const setup = (coefficient: string) =>
  new PreviewPortfolioHandler(
    {
      find: jest
        .fn()
        .mockResolvedValue([
          instrument('a', '10.00', '20.00', 'EQUITY'),
          instrument('b', '-2.00', '10.00', 'FIXED_INCOME'),
        ]),
    } as unknown as Repository<MarketInstrument>,
    {
      find: jest.fn().mockResolvedValue([
        {
          instrument_a_id: 'b',
          instrument_b_id: 'a',
          correlation_coefficient: coefficient,
        },
      ]),
    } as unknown as Repository<MarketCorrelation>,
  );

const half = [
  { instrument_id: 'a', allocation_pct: 50 },
  { instrument_id: 'b', allocation_pct: 50 },
];

describe('PreviewPortfolioHandler', () => {
  it('prinos je ponderisani prosek, a rizik uračunava korelaciju', async () => {
    // sqrt(10² + 5² + 2·10·5·ρ)
    expect(await setup('0').execute({ compositions: half })).toEqual({
      expectedAnnualReturnPct: 4,
      annualVolatilityPct: 11.18,
      riskScore: 0.475,
    });
    expect(await setup('0.5').execute({ compositions: half })).toEqual({
      expectedAnnualReturnPct: 4,
      annualVolatilityPct: 13.23,
      riskScore: 0.475,
    });
  });

  it('nepoznat instrument daje 404', async () => {
    await expect(
      setup('0').execute({
        compositions: [{ instrument_id: 'x', allocation_pct: 100 }],
      }),
    ).rejects.toBeInstanceOf(EntityNotFoundException);
  });
});
