import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketDepreciation } from '../../common/entities/market-depreciation.entity';
import { Asset } from '../../common/entities/asset.entity';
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
import { CalculateVehicleCostController } from './features/calculateVehicleCost/calculate-vehicle-cost.controller';
import { CalculateVehicleCostHandler } from './features/calculateVehicleCost/calculate-vehicle-cost.handler';
import { FindSimilarVehiclesController } from './features/findSimilarVehicles/find-similar-vehicles.controller';
import { FindSimilarVehiclesHandler } from './features/findSimilarVehicles/find-similar-vehicles.handler';
import { FinancialProduct } from '../../common/entities/financial-product.entity';
import { FindAffordableVehiclesController } from './features/findAffordableVehicles/find-affordable-vehicles.controller';
import { FindAffordableVehiclesHandler } from './features/findAffordableVehicles/find-affordable-vehicles.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([MarketDepreciation, Asset, FinancialProduct]),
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
    CalculateVehicleCostController,
    FindSimilarVehiclesController,
    FindAffordableVehiclesController,
  ],
  providers: [
    CreateMarketDepreciationHandler,
    FindAllMarketDepreciationsHandler,
    FindOneMarketDepreciationHandler,
    UpdateMarketDepreciationHandler,
    RemoveMarketDepreciationHandler,
    CalculateValuationHandler,
    CalculateVehicleCostHandler,
    FindSimilarVehiclesHandler,
    FindAffordableVehiclesHandler,
  ],
  exports: [CalculateValuationHandler, TypeOrmModule],
})
export class MarketModule {}
