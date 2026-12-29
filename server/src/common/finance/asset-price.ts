import type { Asset } from 'src/common/entities/asset.entity';

/**
 * Jedinstvena cena imovine za sve finansijske proračune (Korak 1A):
 * `total_price = base_price + Σ assetFeatures.price_impact`.
 * Istu vrednost koriste provera podobnosti proizvoda i simulacije, da proizvod
 * ne bi bio „podoban“ za osnovnu cenu, a simulacija rađena za višu ukupnu cenu.
 */
export function calculateAssetTotalPrice(
  asset: Pick<Asset, 'base_price'> & {
    assetFeatures?: Array<{ price_impact: number }> | null;
  },
): number {
  const basePrice = Number(asset.base_price);
  const featuresImpact =
    asset.assetFeatures?.reduce(
      (sum, af) => sum + Number(af.price_impact),
      0,
    ) || 0;
  return basePrice + featuresImpact;
}
