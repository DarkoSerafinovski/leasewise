import { calculateAssetTotalPrice } from 'src/common/finance/asset-price';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Asset } from 'src/common/entities/asset.entity';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { Repository } from 'typeorm';

@Injectable()
export class GetAssetDetailsHandler {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
  ) {}

  async execute(id: string) {
    const asset = await this.assetRepo.findOne({
      where: { id },
      relations: [
        'vehicle',
        'property',
        'assetFeatures',
        'assetFeatures.feature',
        'marketCategory',
        'maintenances',
        'maintenances.maintenanceType',
        'insurances',
      ],
    });

    if (!asset) {
      throw new EntityNotFoundException('Predmet', id);
    }

    return {
      ...asset,
      total_price: calculateAssetTotalPrice(asset),
    };
  }
}
