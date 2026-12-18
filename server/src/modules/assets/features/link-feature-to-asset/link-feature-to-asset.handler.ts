import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AssetFeature } from 'src/common/entities/asset-feature-entity';
import { Asset, AssetType } from 'src/common/entities/asset.entity';
import { Feature, FeatureCategory } from 'src/common/entities/features.entity';
import { Repository } from 'typeorm';
import { LinkFeatureDto } from './link-feature-to-asset.dto';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';

@Injectable()
export class LinkFeatureToAssetHandler {
  constructor(
    @InjectRepository(Asset)
    private readonly assetRepo: Repository<Asset>,
    @InjectRepository(Feature)
    private readonly featureRepo: Repository<Feature>,
    @InjectRepository(AssetFeature)
    private readonly assetFeatureRepo: Repository<AssetFeature>,
  ) {}

  async execute(dto: LinkFeatureDto) {
    const asset = await this.assetRepo.findOne({ where: { id: dto.asset_id } });
    const feature = await this.featureRepo.findOne({
      where: { id: dto.feature_id },
    });

    if (!asset) {
      throw new EntityNotFoundException('Predmet', dto.asset_id);
    }
    if (!feature) {
      throw new EntityNotFoundException('Karakteristika', dto.feature_id);
    }

    const isVehicleMatch =
      asset.asset_type === AssetType.VEHICLE &&
      feature.category === FeatureCategory.VEHICLE_EQUIPMENT;

    const isPropertyMatch =
      asset.asset_type === AssetType.PROPERTY &&
      feature.category === FeatureCategory.PROPERTY_FEATURE;

    if (!isVehicleMatch && !isPropertyMatch) {
      throw new BusinessValidationException(
        `Karakteristika '${feature.category}' ne može biti pridodata imovini tipa '${asset.asset_type}'.`,
      );
    }

    const assetFeature = this.assetFeatureRepo.create(dto);
    await this.assetFeatureRepo.save(assetFeature);

    return {
      success: true,
      message: `Karakteristika '${feature.name}' je uspešno dodata na '${asset.name}'.`,
    };
  }
}
