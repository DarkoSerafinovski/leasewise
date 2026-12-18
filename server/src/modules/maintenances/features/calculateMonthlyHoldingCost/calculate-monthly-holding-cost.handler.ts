import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Asset } from '../../../../common/entities/asset.entity';
import { Repository } from 'typeorm';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';

@Injectable()
export class CalculateMonthlyHoldingCostHandler {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
  ) {}

  async execute(assetId: string): Promise<number> {
    const asset = await this.assetRepo.findOne({
      where: { id: assetId },
      relations: ['insurances', 'maintenances'],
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
      const frequency = maint.frequency_months;
      return total + cost / frequency;
    }, 0);

    const totalMonthlyCost = monthlyInsurance + monthlyMaintenance;

    return Math.round(totalMonthlyCost * 100) / 100;
  }
}
