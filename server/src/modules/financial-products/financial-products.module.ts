import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asset } from 'src/common/entities/asset.entity';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { ProductCondition } from 'src/common/entities/product-condition.entity';
import { TaxShieldRule } from 'src/common/entities/tax-shield-rule.entity';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { ProductEligibility } from 'src/common/entities/product-eligibility.entity';
import { Provider } from 'src/common/entities/provider.entity';
import { CreateFullProductController } from './features/createFullProduct/create-full-product.controller';
import { CreateFullProductHandler } from './features/createFullProduct/create-full-product.handler';
import { GetFullAnalysisController } from './features/getFullAnalysis/get-full-analysis.controller';
import { CalculateAmortizationHandler } from './features/getFullAnalysis/calculate-amortization.handler';
import { CalculateTaxBenefitsHandler } from './features/getFullAnalysis/calculate-tax-benefits.handler';
import { FindEligibleProductsForAssetHandler } from './features/getEligibleProductsForAsset/find-eligible-products-for-asset.handler';
import { FindEligibleProductsForAssetController } from './features/getEligibleProductsForAsset/find-eligible-products-for-asset.controller';
import { FindAllProductsController } from './features/findAllProducts/find-all-products.controller';
import { FindAllProductsHandler } from './features/findAllProducts/find-all-products.handler';
import { FindAllFilteredProductsController } from './features/findAllFiltered/find-all-filtered-products.controller';
import { FindAllFilteredProductsHandler } from './features/findAllFiltered/find-all-filtered-products.handler';
import { FindOneProductHandler } from './features/findOneProduct/find-one-product.handler';
import { FindOneProductController } from './features/findOneProduct/find-one-product.controller';
import { UpdateFullProductController } from './features/updateFullProduct/update-full-product.controller';
import { UpdateFullProductHandler } from './features/updateFullProduct/update-full-product.handler';
import { ToggleActiveStatusHandler } from './features/toggleActiveStatus/toggle-active-status.handler';
import { ToggleActiveStatusController } from './features/toggleActiveStatus/toggle-active-status.controller';
import { ProductChange } from 'src/common/entities/product-change.entity';
import { GetProductChangesController } from './features/getProductChanges/get-product-changes.controller';
import { GetProductChangesHandler } from './features/getProductChanges/get-product-changes.handler';
import { UserContextModule } from 'src/common/user-context/user-context.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FinancialProduct,
      ProductCondition,
      TaxShieldRule,
      IndexRate,
      ProductEligibility,
      Provider,
      Asset,
      ProductChange,
    ]),
    UserContextModule,
  ],
  controllers: [
    CreateFullProductController,
    GetFullAnalysisController,
    FindEligibleProductsForAssetController,
    FindAllProductsController,
    FindAllFilteredProductsController,
    FindOneProductController,
    UpdateFullProductController,
    ToggleActiveStatusController,
    GetProductChangesController,
  ],
  providers: [
    CreateFullProductHandler,
    CalculateAmortizationHandler,
    CalculateTaxBenefitsHandler,
    FindEligibleProductsForAssetHandler,
    FindAllProductsHandler,
    FindAllFilteredProductsHandler,
    FindOneProductHandler,
    UpdateFullProductHandler,
    ToggleActiveStatusHandler,
    GetProductChangesHandler,
  ],
  exports: [
    TypeOrmModule,
    CreateFullProductHandler,
    UpdateFullProductHandler,
    ToggleActiveStatusHandler,
    GetProductChangesHandler,
    CalculateAmortizationHandler,
    FindEligibleProductsForAssetHandler,
  ],
})
export class FinancialProductsModule {}
