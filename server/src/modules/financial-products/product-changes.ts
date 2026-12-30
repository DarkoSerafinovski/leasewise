import { AssetType } from 'src/common/entities/asset.entity';
import type { FinancialProduct } from 'src/common/entities/financial-product.entity';
import {
  ProductChange,
  type ChangeValue,
  type FieldChange,
  type ProductChangeAction,
} from 'src/common/entities/product-change.entity';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import type { EntityManager } from 'typeorm';

export type ChangeAuthor = Pick<ActiveUserData, 'userId' | 'role'>;

/** Veze bez kojih se izmena ne može uporediti. */
export const PRODUCT_RELATIONS = [
  'provider',
  'conditions',
  'conditions.index_rate_ref',
  'tax_rules',
  'eligibility_rules',
];

/** Decimalne kolone stižu iz baze kao tekst („5.90“). */
const toNumber = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);

function readFields(product: FinancialProduct): Record<string, ChangeValue> {
  const { conditions, tax_rules: tax } = product;
  const vehicle = product.eligibility_rules?.find(
    (rule) => rule.asset_type === AssetType.VEHICLE,
  );
  return {
    is_active: product.is_active,
    product_type: product.product_type,
    nominal_interest_rate: toNumber(conditions?.nominal_interest_rate),
    is_variable: conditions?.is_variable ?? null,
    // Kod fiksne kamate indeks ne utiče na ratu.
    index_rate: conditions?.is_variable
      ? (conditions.index_rate_ref?.name ?? null)
      : null,
    effective_interest_rate: toNumber(conditions?.effective_interest_rate),
    margin: toNumber(conditions?.margin),
    processing_fee_pct: toNumber(conditions?.processing_fee_pct),
    min_down_payment_pct: toNumber(conditions?.min_down_payment_pct),
    max_tenure_months: toNumber(conditions?.max_tenure_months),
    residual_value_pct: toNumber(conditions?.residual_value_pct),
    max_dti_allowed: toNumber(product.max_dti_allowed),
    min_asset_value: toNumber(vehicle?.min_asset_value),
    max_asset_value: toNumber(vehicle?.max_asset_value),
    max_asset_age: toNumber(vehicle?.max_asset_age),
    is_allowed: vehicle?.is_allowed ?? null,
    vat_deductible_pct: toNumber(tax?.vat_deductible_pct),
    expense_recognition_pct: toNumber(tax?.expense_recognition_pct),
    depreciation_acceleration_allowed:
      tax?.depreciation_acceleration_allowed ?? null,
    is_off_balance_sheet: tax?.is_off_balance_sheet ?? null,
  };
}

export function diffProducts(
  before: FinancialProduct,
  after: FinancialProduct,
): FieldChange[] {
  const old = readFields(before);
  return Object.entries(readFields(after))
    .filter(([field, value]) => value !== old[field])
    .map(([field, value]) => ({ field, before: old[field], after: value }));
}

/** Upis u istoj transakciji kao izmena, da nijedna ne ostane nezabeležena. */
export async function recordProductChange(
  manager: EntityManager,
  productId: string,
  author: ChangeAuthor,
  action: ProductChangeAction,
  changes: FieldChange[] = [],
): Promise<void> {
  if (action === 'updated' && changes.length === 0) return;
  await manager.insert(ProductChange, {
    product_id: productId,
    author_id: author.userId,
    author_role: author.role,
    action,
    changes,
  });
}
