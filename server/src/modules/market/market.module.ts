import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketDepreciation } from '../../common/entities/market-depreciation.entity';
import { AssetsModule } from '../assets/assets.module';
import { MaintenancesModule } from '../maintenances/maintenances.module';
import { CreateMarketDepreciationController } from './features/createMarketDepreciation/create-market-depreciation.controller';
import { CreateMarketDepreciationHandler } from './features/createMarketDepreciation/create-market-depreciation.handler';
import { FindAllMarketDepreciationsHandler } from './features/findAllMarketDepreciation/find-all-market-decepriation.handler';
import { FindAllMarketDepreciationsController } from './features/findAllMarketDepreciation/find-all-market-decepriation.controller';
import { FindOneMarketDepreciationController } from './features/findOneMarketDepreciation/find-one-market-depreciation.controller';
import { FindOneMarketDepreciationHandler } from './features/findOneMarketDepreciation/find-one-market-depreciation.handler';
import { UpdateMarketDepreciationController } from './features/updateMarketDepreciation/update-market-depreciation.controller';
import { UpdateMarketDepreciationHandler } from './features/updateMarketDepreciation/update-market-depreciation.handler';
import { RemoveMarketDepreciationHandler } from './features/removeMarketDepreciation/remove-market-depreciation.handler';
import { RemoveMarketDepreciationController } from './features/removeMarketDepreciation/remove-market-depreciation.controller';
import { CalculateValuationController } from './features/calculateValuation/calculate-valuation.controller';
import { CalculateValuationHandler } from './features/calculateValuation/calculate-valuation.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([MarketDepreciation]),
    forwardRef(() => AssetsModule),
    forwardRef(() => MaintenancesModule),
  ],
  controllers: [
    CreateMarketDepreciationController,
    FindAllMarketDepreciationsController,
    FindOneMarketDepreciationController,
    UpdateMarketDepreciationController,
    RemoveMarketDepreciationController,
    CalculateValuationController,
  ],
  providers: [
    CreateMarketDepreciationHandler,
    FindAllMarketDepreciationsHandler,
    FindOneMarketDepreciationHandler,
    UpdateMarketDepreciationHandler,
    RemoveMarketDepreciationHandler,
    CalculateValuationHandler,
  ],
  exports: [CalculateValuationHandler, TypeOrmModule],
})
export class MarketModule {}
