import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { GetAssetDetailsHandler } from '../../../assets/features/get-asset-details/get-asset-details.handler';
import { GetAssetFinancialProfileHandler } from '../../../../modules/maintenances/features/getAssetFinancialProfile/get-asset-financial-profile.handler';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { projectAssetValue } from 'src/common/finance/tco';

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
      throw new BusinessValidationException(
        'Imovina nema dodeljenu tržišnu kategoriju, pa procena vrednosti nije moguća.',
      );
    }

    // Procenat promene se računa u odnosu na cenu: bez pozitivne cene bi bio
    // NaN/Infinity (u JSON-u `null`), pa se zahtev odbija jasnom porukom.
    const baseValue = Number(asset.total_price);
    if (!Number.isFinite(baseValue) || baseValue <= 0) {
      throw new BusinessValidationException(
        'Imovina nema validnu cenu (mora biti veća od nule), pa procena vrednosti nije moguća.',
      );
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

    const { is_appreciation } = asset.marketCategory;
    // Ista kriva kao rezidualna vrednost u simulacijama (common/finance/tco.ts).
    const projectedValue = projectAssetValue(
      baseValue,
      asset.marketCategory,
      yearsDiff * 12,
      hasMaintenance,
    );

    const totalChange = projectedValue - baseValue;

    return {
      assetName: asset.name,
      calculationDate: new Date().toISOString(),
      targetYear,
      baseValue,
      projectedValue: Math.round(projectedValue * 100) / 100,
      diff: {
        amount: Math.round(totalChange * 100) / 100,
        percentage: Math.round((totalChange / baseValue) * 10000) / 100,
        isAppreciation: is_appreciation,
      },
      factors: {
        appliedMaintenanceBonus: !is_appreciation && hasMaintenance,
        category: asset.marketCategory.category_name,
      },
    };
  }
}
