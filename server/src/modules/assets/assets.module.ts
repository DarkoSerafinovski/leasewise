import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketModule } from '../market/market.module';
import { Asset } from 'src/common/entities/asset.entity';
import { Property } from 'src/common/entities/property.entity';
import { Vehicle } from 'src/common/entities/vehicles.entity';
import { Feature } from 'src/common/entities/features.entity';
import { AssetFeature } from 'src/common/entities/asset-feature-entity';
import { CreateAssetController } from './features/create-asset/create-asset.controller';
import { CreateAssetHandler } from './features/create-asset/create-asset.handler';
import { GetAssetsHandler } from './features/get-assets/get-assets.handler';
import { GetAssetsController } from './features/get-assets/get-assets,controller';
import { GetAssetDetailsController } from './features/get-asset-details/get-asset-details.controller';
import { GetAssetDetailsHandler } from './features/get-asset-details/get-asset-details.handler';
import { UpdateAssetController } from './features/update-asset/update-asset.controller';
import { UpdateAssetHandler } from './features/update-asset/update-asset.handler';
import { LinkFeatureToAssetController } from './features/link-feature-to-asset/link-feature-to-asset.controller';
import { LinkFeatureToAssetHandler } from './features/link-feature-to-asset/link-feature-to-asset.handler';
import { CreateFeatureController } from './features/create-feature/create-feature.controller';
import { CreateFeatureHandler } from './features/create-feature/create-feature.handler';
import { GetFeaturesController } from './features/get-features/get-features.controller';
import { GetFeaturesHandler } from './features/get-features/get-features.handler';
import { UpdateFeatureController } from './features/update-feature/update-feature.controller';
import { UpdateFeatureHandler } from './features/update-feature/update-feature.handler';
import { RemoveFeatureController } from './features/remove-feature/remove-feature.controller';
import { RemoveFeatureHandler } from './features/remove-feature/remove-feature.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([Asset, Property, Vehicle, Feature, AssetFeature]),
    forwardRef(() => MarketModule),
  ],
  controllers: [
    CreateAssetController,
    GetAssetsController,
    GetFeaturesController,
    GetAssetDetailsController,
    UpdateAssetController,
    LinkFeatureToAssetController,
    CreateFeatureController,
    UpdateFeatureController,
    RemoveFeatureController,
  ],
  providers: [
    CreateAssetHandler,
    GetAssetsHandler,
    GetAssetDetailsHandler,
    UpdateAssetHandler,
    LinkFeatureToAssetHandler,
    CreateFeatureHandler,
    GetFeaturesHandler,
    UpdateFeatureHandler,
    RemoveFeatureHandler,
  ],
  exports: [TypeOrmModule, GetAssetDetailsHandler],
})
export class AssetsModule {}
