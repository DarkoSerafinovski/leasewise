import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { GetAssetDetailsHandler } from '../../../assets/features/get-asset-details/get-asset-details.handler';
import { CalculateValuationHandler } from '../../../market/features/calculateValuation/calculate-valuation.handler';
import { CalculateMonthlyHoldingCostHandler } from '../calculateMonthlyHoldingCost/calculate-monthly-holding-cost.handler';

@Injectable()
export class GetProjectedTotalCostHandler {
  constructor(
    private readonly getAssetDetailsHandler: GetAssetDetailsHandler,
    private readonly calculateMonthlyHoldingCostHandler: CalculateMonthlyHoldingCostHandler,
    @Inject(forwardRef(() => CalculateValuationHandler))
    private readonly calculateValuationHandler: CalculateValuationHandler,
  ) {}

  async execute(assetId: string, years: number) {
    const asset = await this.getAssetDetailsHandler.execute(assetId);
    const initialValue = Number(asset.total_price);

    const baseMonthlyCost =
      await this.calculateMonthlyHoldingCostHandler.execute(assetId);

    let annualTax = 0;
    if (asset.property && asset.property.annual_property_tax) {
      annualTax = Number(asset.property.annual_property_tax);
    }

    const totalTaxForPeriod = annualTax * years;
    const baseOperatingCosts = baseMonthlyCost * (years * 12);
    const totalOperatingCosts = baseOperatingCosts + totalTaxForPeriod;

    const adjustedMonthlyCost = totalOperatingCosts / (years * 12);

    const targetYear = new Date().getFullYear() + years;
    const valuation = await this.calculateValuationHandler.execute(
      assetId,
      targetYear,
    );

    const futureValue = valuation.projectedValue;
    const depreciation = initialValue - futureValue;

    const totalTCO = depreciation + totalOperatingCosts;

    return {
      summary: {
        asset_name: asset.name,
        period_years: years,
        total_tco: Math.round(totalTCO * 100) / 100,
        monthly_avg: Math.round((totalTCO / (years * 12)) * 100) / 100,
      },
      value_projection: {
        initial_value: initialValue,
        future_value: futureValue,
        depreciation_loss: Math.round(depreciation * 100) / 100,
        loss_percentage: valuation.diff.percentage,
      },
      operating_costs: {
        total_maintenance_and_insurance:
          Math.round(totalOperatingCosts * 100) / 100,
        monthly_holding_cost: Math.round(adjustedMonthlyCost * 100) / 100,
        annual_property_tax:
          annualTax > 0 ? Math.round(annualTax * 100) / 100 : undefined,
      },
      factors: {
        maintenance_bonus_applied: valuation.factors.appliedMaintenanceBonus,
        market_category: valuation.factors.category,
      },
    };
  }
}
