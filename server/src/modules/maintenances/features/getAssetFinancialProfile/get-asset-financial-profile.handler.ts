import { formatMonths } from 'src/common/text/months';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Asset } from 'src/common/entities/asset.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class GetAssetFinancialProfileHandler {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
  ) {}

  async execute(assetId: string) {
    const asset = await this.assetRepo.findOne({
      where: { id: assetId },
      relations: ['insurances', 'maintenances', 'maintenances.maintenanceType'],
    });

    if (!asset) {
      throw new EntityNotFoundException('Asset');
    }

    const monthlyInsurance =
      asset.insurances.reduce((total, ins) => {
        return total + Number(ins.annual_premium);
      }, 0) / 12;

    const monthlyMaintenance = asset.maintenances.reduce((total, maint) => {
      const cost = Number(maint.estimated_cost);
      const frequency = Number(maint.frequency_months);
      // Zaštita od deljenja nulom za loše unete podatke (DTO traži >= 1).
      return frequency > 0 ? total + cost / frequency : total;
    }, 0);

    const monthlyHoldingCost =
      Math.round((monthlyInsurance + monthlyMaintenance) * 100) / 100;

    const maintenanceBreakdown = asset.maintenances.map((m) => ({
      type: m.maintenanceType?.name || 'Nepoznato',
      monthly_impact:
        m.frequency_months > 0
          ? Math.round((Number(m.estimated_cost) / m.frequency_months) * 100) /
            100
          : 0,
      full_cost: Number(m.estimated_cost),
      frequency: formatMonths(m.frequency_months),
    }));

    const insuranceBreakdown = asset.insurances.map((i) => ({
      type: i.insurance_type,
      monthly_impact: Math.round((Number(i.annual_premium) / 12) * 100) / 100,
      full_cost: Number(i.annual_premium),
    }));

    return {
      asset_id: assetId,
      total_monthly_holding_cost: monthlyHoldingCost,
      currency: asset.currency,
      breakdown: {
        maintenances: maintenanceBreakdown,
        insurances: insuranceBreakdown,
      },
      summary: {
        insurance_total_monthly:
          Math.round(
            insuranceBreakdown.reduce((s, i) => s + i.monthly_impact, 0) * 100,
          ) / 100,
        maintenance_total_monthly:
          Math.round(
            maintenanceBreakdown.reduce((s, m) => s + m.monthly_impact, 0) *
              100,
          ) / 100,
      },
    };
  }
}
