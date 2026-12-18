import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CreditScoreCategory } from '../../common/entities/credit-score-category.entity';
import { CreditSnapshot } from '../../common/entities/credit-snapshot.entity';
import { UsersModule } from '../users/users.module';
import { FinancialProductsModule } from '../financial-products/financial-products.module';
import { CreateCategoryController } from './features/create-category/create-category.controller';
import { CreateCategoryHandler } from './features/create-category/create-category.handler';
import { FindAllCategoriesController } from './features/find-all-categories/find-all-categories.controller';
import { FindAllCategoriesHandler } from './features/find-all-categories/find-all-categories.handler';
import { FindOneCategoryController } from './features/find-one-category/find-one-category.controller';
import { FindOneCategoryHandler } from './features/find-one-category/find-one-category.handler';
import { UpdateCategoryController } from './features/update-category/update-category.controller';
import { UpdateCategoryHandler } from './features/update-category/update-category.handler';
import { ToggleCategoryActivationController } from './features/toggle-category-activation/toggle-category-activation.controller';
import { ToggleCategoryActivationHandler } from './features/toggle-category-activation/toggle-category-activation.handler';
import { RemoveCategoryController } from './features/remove-category/remove-category.controller';
import { RemoveCategoryHandler } from './features/remove-category/remove-category.handler';
import { FindByUserIdController } from './features/findByUserId/find-by-user-id.controller';
import { FindByUserIdHandler } from './features/findByUserId/find-by-user-id.handler';
import { FindMySnapshotsController } from './features/findMySnapshots/find-my-snapshots.controller';
import { FindOneSnapshotController } from './features/findOneSnapshot/find-one-snapshot.controller';
import { FindOneSnapshotHandler } from './features/findOneSnapshot/find-one-snapshot.handler';
import { RemoveSnapshotController } from './features/removeSnapshot/remove-snapshot.controller';
import { RemoveSnapshotHandler } from './features/removeSnapshot/remove-snapshot.handler';
import { EvaluateCreditWorthinessController } from './features/evaluateCreditWorthiness/evaluate-credit-worthiness.controller';
import { EvaluateCreditWorthinessHandler } from './features/evaluateCreditWorthiness/evaluate-credit-worthiness.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([CreditScoreCategory, CreditSnapshot]),
    UsersModule,
    FinancialProductsModule,
  ],
  controllers: [
    CreateCategoryController,
    FindAllCategoriesController,
    FindOneCategoryController,
    UpdateCategoryController,
    ToggleCategoryActivationController,
    RemoveCategoryController,
    FindByUserIdController,
    FindMySnapshotsController,
    FindOneSnapshotController,
    RemoveSnapshotController,
    ToggleCategoryActivationController,
    EvaluateCreditWorthinessController,
  ],
  providers: [
    CreateCategoryHandler,
    FindAllCategoriesHandler,
    FindOneCategoryHandler,
    UpdateCategoryHandler,
    ToggleCategoryActivationHandler,
    RemoveCategoryHandler,
    FindByUserIdHandler,
    FindOneSnapshotHandler,
    RemoveSnapshotHandler,
    ToggleCategoryActivationHandler,
    EvaluateCreditWorthinessHandler,
  ],
  exports: [TypeOrmModule],
})
export class CreditScoreModule {}
