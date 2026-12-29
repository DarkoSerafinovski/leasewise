import type { GetAssetDetailsHandler } from '../../../assets/features/get-asset-details/get-asset-details.handler';
import type { GetAssetFinancialProfileHandler } from '../../../maintenances/features/getAssetFinancialProfile/get-asset-financial-profile.handler';
import { CalculateValuationHandler } from './calculate-valuation.handler';

const category = {
  category_name: 'Putnička vozila',
  year_1_pct: 0.2,
  annual_avg_pct: 0.1,
  is_appreciation: false,
};

function setup(asset: Record<string, unknown>) {
  const assets = { execute: jest.fn().mockResolvedValue(asset) };
  const profile = {
    execute: jest.fn().mockResolvedValue({
      breakdown: { maintenances: [], insurances: [] },
    }),
  };
  return new CalculateValuationHandler(
    assets as unknown as GetAssetDetailsHandler,
    profile as unknown as GetAssetFinancialProfileHandler,
  );
}

const nextYear = new Date().getFullYear() + 1;

describe('CalculateValuationHandler', () => {
  it('računa promenu i procenat u odnosu na cenu', async () => {
    const handler = setup({
      name: 'Auto',
      total_price: '10000',
      marketCategory: category,
    });
    const res = await handler.execute('a', nextYear);

    expect(res.baseValue).toBe(10000);
    expect(res.projectedValue).toBe(8000); // 1. godina: -20%
    expect(res.diff).toEqual({
      amount: -2000,
      percentage: -20,
      isAppreciation: false,
    });
  });

  it.each([0, '0', null, 'abc', -5])(
    'odbija cenu %p umesto deljenja nulom (NaN/Infinity)',
    async (price) => {
      const handler = setup({
        name: 'Auto',
        total_price: price,
        marketCategory: category,
      });
      await expect(handler.execute('a', nextYear)).rejects.toMatchObject({
        status: 400,
        message: expect.stringContaining('validnu cenu') as unknown,
      });
    },
  );

  it('bez tržišne kategorije vraća 400 sa srpskom porukom (ne 500)', async () => {
    const handler = setup({ name: 'Auto', total_price: '10000' });
    await expect(handler.execute('a', nextYear)).rejects.toMatchObject({
      status: 400,
    });
  });
});
