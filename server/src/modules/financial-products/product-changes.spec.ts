import { AssetType } from 'src/common/entities/asset.entity';
import type { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { ProductChange } from 'src/common/entities/product-change.entity';
import type { EntityManager } from 'typeorm';
import { diffProducts, recordProductChange } from './product-changes';

const product = (conditions: object = {}, vehicle: object = {}) =>
  ({
    is_active: true,
    product_type: 'FINANCIAL_LEASE',
    max_dti_allowed: '0.45',
    conditions: {
      nominal_interest_rate: '5.90',
      is_variable: false,
      index_rate_ref: { name: 'Fiksna stopa' },
      max_tenure_months: 60,
      ...conditions,
    },
    eligibility_rules: [
      { asset_type: AssetType.PROPERTY, min_asset_value: '1.00' },
      { asset_type: AssetType.VEHICLE, min_asset_value: '1000.00', ...vehicle },
    ],
  }) as unknown as FinancialProduct;

describe('diffProducts', () => {
  it('ne vidi izmenu kada je ista vrednost zapisana drugačije', () => {
    expect(
      diffProducts(product(), product({ nominal_interest_rate: 5.9 })),
    ).toEqual([]);
  });

  it('daje staru i novu vrednost, i za pravilo o vozilima', () => {
    expect(
      diffProducts(
        product(),
        product({ nominal_interest_rate: '5.50' }, { min_asset_value: null }),
      ),
    ).toEqual([
      { field: 'nominal_interest_rate', before: 5.9, after: 5.5 },
      { field: 'min_asset_value', before: 1000, after: null },
    ]);
  });

  it('kod fiksne kamate zanemaruje referentnu stopu', () => {
    expect(diffProducts(product(), product({ index_rate_ref: null }))).toEqual(
      [],
    );
    expect(
      diffProducts(
        product(),
        product({ is_variable: true, index_rate_ref: { name: '3M EURIBOR' } }),
      ),
    ).toEqual([
      { field: 'is_variable', before: false, after: true },
      { field: 'index_rate', before: null, after: '3M EURIBOR' },
    ]);
  });
});

describe('recordProductChange', () => {
  const author = { userId: 'u1', role: 'partner' };

  it('ne beleži čuvanje bez izmena, a novu ponudu beleži', async () => {
    const insert = jest.fn();
    const manager = { insert } as unknown as EntityManager;
    await recordProductChange(manager, 'p1', author, 'updated', []);
    expect(insert).not.toHaveBeenCalled();

    await recordProductChange(manager, 'p1', author, 'created');
    expect(insert).toHaveBeenCalledWith(ProductChange, {
      product_id: 'p1',
      author_id: 'u1',
      author_role: 'partner',
      action: 'created',
      changes: [],
    });
  });
});
