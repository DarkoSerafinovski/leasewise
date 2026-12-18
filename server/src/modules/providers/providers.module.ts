import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Provider } from 'src/common/entities/provider.entity';
import { CreateProviderController } from './features/createProvider/create-provider.controller';
import { CreateProviderHandler } from './features/createProvider/create-provider.handler';
import { FindAllProvidersController } from './features/findAllProviders/find-all-providers.controller';
import { FindAllProvidersHandler } from './features/findAllProviders/find-all-providers.handler';
import { FindOneProviderHandler } from './features/findOneProvider/find-one-provider.handler';
import { FindOneProviderController } from './features/findOneProvider/find-one-provider.controller';
import { UpdateProviderController } from './features/updateProvider/update-provider.controller';
import { UpdateProviderHandler } from './features/updateProvider/update-provider.handler';
import { RemoveProviderHandler } from './features/removeProvider/remove-provider.handler';
import { RemoveProviderController } from './features/removeProvider/remove-provider.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Provider])],
  controllers: [
    CreateProviderController,
    FindAllProvidersController,
    FindOneProviderController,
    UpdateProviderController,
    RemoveProviderController,
  ],
  providers: [
    CreateProviderHandler,
    FindAllProvidersHandler,
    FindOneProviderHandler,
    UpdateProviderHandler,
    RemoveProviderHandler,
  ],
  exports: [TypeOrmModule],
})
export class ProvidersModule {}
