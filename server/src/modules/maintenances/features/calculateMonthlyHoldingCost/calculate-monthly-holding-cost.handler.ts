import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Asset } from '../../../../common/entities/asset.entity';
import { Repository } from 'typeorm';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { calculateMonthlyHoldingCosts } from 'src/common/finance/tco';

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

    // Ista formula kao TCO u simulacijama (common/finance/tco.ts); održavanje sa
    // frequency_months <= 0 se preskače (zaštita od deljenja nulom).
    const totalMonthlyCost = calculateMonthlyHoldingCosts({
      insurances: asset.insurances,
      maintenances: asset.maintenances,
    }).monthlyInsuranceAndMaintenance;

    return Math.round(totalMonthlyCost * 100) / 100;
  }
}
