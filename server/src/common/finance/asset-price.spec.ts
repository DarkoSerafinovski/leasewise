import { calculateAssetTotalPrice } from './asset-price';

describe('calculateAssetTotalPrice', () => {
  it('sabira osnovnu cenu i uticaj opreme (decimal stringovi iz baze)', () => {
    expect(
      calculateAssetTotalPrice({
        base_price: '20000.00' as unknown as number,
        assetFeatures: [
          { price_impact: '1500.50' as unknown as number },
          { price_impact: 499.5 },
        ],
      }),
    ).toBe(22000);
  });

  it('bez opreme vraća osnovnu cenu', () => {
    expect(calculateAssetTotalPrice({ base_price: 15000 })).toBe(15000);
    expect(
      calculateAssetTotalPrice({ base_price: 15000, assetFeatures: [] }),
    ).toBe(15000);
  });
});
