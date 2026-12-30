import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { CreateIndexRateController } from './features/createIndexRate/create-index-rate.controller';
import { CreateIndexRateHandler } from './features/createIndexRate/create-index-rate.handler';
import { FindAllIndexRatesController } from './features/findAllIndexRates/find-all-index-rates.controller';
import { FindAllIndexRatesHandler } from './features/findAllIndexRates/find-all-index-rates.handler';
import { FindOneIndexRateController } from './features/findOneIndexRate/find-one-index-rate.controller';
import { FindOneIndexRateHandler } from './features/findOneIndexRate/find-one-index-rate.handler';
import { UpdateIndexRateHandler } from './features/updateIndexRate/update-index-rate.handler';
import { UpdateIndexRateController } from './features/updateIndexRate/update-index-rate.controller';
import { RemoveIndexRateController } from './features/removeIndexRate/remove-index-rate.controller';
import { RemoveIndexRateHandler } from './features/removeIndexRate/remove-index-rate.handler';
import { SyncEuriborHandler } from './features/syncEuribor/sync-euribor.handler';

@Module({
  imports: [TypeOrmModule.forFeature([IndexRate])],
  controllers: [
    CreateIndexRateController,
    FindAllIndexRatesController,
    FindOneIndexRateController,
    UpdateIndexRateController,
    RemoveIndexRateController,
  ],
  providers: [
    CreateIndexRateHandler,
    FindAllIndexRatesHandler,
    FindOneIndexRateHandler,
    UpdateIndexRateHandler,
    RemoveIndexRateHandler,
    SyncEuriborHandler,
  ],
  exports: [TypeOrmModule, SyncEuriborHandler],
})
export class IndexRatesModule {}
