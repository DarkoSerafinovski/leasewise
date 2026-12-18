import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { GetAssetDetailsHandler } from '../../../assets/features/get-asset-details/get-asset-details.handler';
import { GetAssetFinancialProfileHandler } from '../../../../modules/maintenances/features/getAssetFinancialProfile/get-asset-financial-profile.handler';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

export interface ValuationResult {
  assetName: string;
  calculationDate: string;
  targetYear: number;
  baseValue: number;
  projectedValue: number;
  diff: {
    amount: number;
    percentage: number;
    isAppreciation: boolean;
  };
  factors: {
    appliedMaintenanceBonus: boolean;
    category: string;
  };
}

@Injectable()
export class CalculateValuationHandler {
  constructor(
    private readonly getAssetDetailsHandler: GetAssetDetailsHandler,
    @Inject(forwardRef(() => GetAssetFinancialProfileHandler))
    private readonly getAssetFinancialProfile: GetAssetFinancialProfileHandler,
  ) {}

  async execute(assetId: string, targetYear: number): Promise<ValuationResult> {
    const asset = await this.getAssetDetailsHandler.execute(assetId);

    if (!asset.marketCategory) {
      throw new Error('Asset nema dodeljenu tržišnu kategoriju.');
    }

    const financialProfile =
      await this.getAssetFinancialProfile.execute(assetId);
    const hasMaintenance =
      financialProfile.breakdown.maintenances.length > 0 ||
      financialProfile.breakdown.insurances.length > 0;

    const currentYear = new Date().getFullYear();
    const yearsDiff = targetYear - currentYear;

    if (yearsDiff < 0) {
      throw new BusinessValidationException('Godina je u prošlosti.');
    }

    let projectedValue = Number(asset.total_price);
    const { year_1_pct, annual_avg_pct, is_appreciation } =
      asset.marketCategory;

    for (let i = 1; i <= yearsDiff; i++) {
      let currentRate = i === 1 ? Number(year_1_pct) : Number(annual_avg_pct);

      if (!is_appreciation && hasMaintenance) {
        currentRate = currentRate * 0.8;
      }

      projectedValue = is_appreciation
        ? projectedValue * (1 + currentRate)
        : projectedValue * (1 - currentRate);
    }

    const totalChange = projectedValue - Number(asset.total_price);

    return {
      assetName: asset.name,
      calculationDate: new Date().toISOString(),
      targetYear,
      baseValue: Number(asset.total_price),
      projectedValue: Math.round(projectedValue * 100) / 100,
      diff: {
        amount: Math.round(totalChange * 100) / 100,
        percentage:
          Math.round((totalChange / Number(asset.total_price)) * 10000) / 100,
        isAppreciation: is_appreciation,
      },
      factors: {
        appliedMaintenanceBonus: !is_appreciation && hasMaintenance,
        category: asset.marketCategory.category_name,
      },
    };
  }
}
