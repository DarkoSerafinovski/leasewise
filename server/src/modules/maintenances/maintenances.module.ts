import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Insurance } from '../../common/entities/insurance.entity';
import { AssetMaintenance } from '../../common/entities/asset-maintenance.entity';
import { MaintenanceType } from '../../common/entities/maintenance-type.entity';
import { AssetsModule } from '../assets/assets.module';
import { MarketModule } from '../market/market.module';
import { CreateMaintenanceTypeController } from './features/createMaintenanceType/create-maintenance-type.controller';
import { CreateMaintenanceTypeHandler } from './features/createMaintenanceType/create-maintenance-type.handler';
import { CreateMaintenanceController } from './features/createMaintenance/create-maintenance.controller';
import { CreateInsuranceHandler } from './features/createInsurance/create-insurance.handler';
import { CreateInsuranceController } from './features/createInsurance/create-insurance.controller';
import { FindAllMaintenanceTypesController } from './features/findAllMaintenanceTypes/find-all-maintenance-types.controller';
import { FindAllMaintenanceTypesHandler } from './features/findAllMaintenanceTypes/find-all-maintenance-types.handler';
import { UpdateMaintenanceTypeHandler } from './features/updateMaintenanceType/update-maintenance-type.handler';
import { UpdateMaintenanceTypeController } from './features/updateMaintenanceType/update-maintenance-type.controller';
import { RemoveMaintenanceTypeController } from './features/removeMaintenanceType/remove-maintenance-type.controller';
import { RemoveMaintenanceTypeHandler } from './features/removeMaintenanceType/remove-maintenance-type.handler';
import { CalculateMonthlyHoldingCostHandler } from './features/calculateMonthlyHoldingCost/calculate-monthly-holding-cost.handler';
import { GetAssetFinancialProfileHandler } from './features/getAssetFinancialProfile/get-asset-financial-profile.handler';
import { GetAssetFinancialProfileController } from './features/getAssetFinancialProfile/get-asset-financial-profile.controller';
import { GetProjectedTotalCostController } from './features/getProjectedTotalCost/get-projected-total-cost.controller';
import { GetProjectedTotalCostHandler } from './features/getProjectedTotalCost/get-projected-total-cost.handler';
import { CreateMaintenanceHandler } from './features/createMaintenance/create-maintenance.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([Insurance, MaintenanceType, AssetMaintenance]),
    forwardRef(() => AssetsModule),
    forwardRef(() => MarketModule),
  ],
  controllers: [
    CreateMaintenanceTypeController,
    CreateMaintenanceController,
    CreateInsuranceController,
    FindAllMaintenanceTypesController,
    UpdateMaintenanceTypeController,
    RemoveMaintenanceTypeController,
    GetAssetFinancialProfileController,
    GetProjectedTotalCostController,
  ],
  providers: [
    CreateMaintenanceTypeHandler,
    CreateMaintenanceHandler,
    CreateInsuranceHandler,
    FindAllMaintenanceTypesHandler,
    UpdateMaintenanceTypeHandler,
    RemoveMaintenanceTypeHandler,
    CalculateMonthlyHoldingCostHandler,
    GetAssetFinancialProfileHandler,
    GetProjectedTotalCostHandler,
  ],
  exports: [TypeOrmModule, GetAssetFinancialProfileHandler],
})
export class MaintenancesModule {}
