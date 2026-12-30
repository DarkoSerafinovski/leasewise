import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IndexRate } from 'src/common/entities/index-rate.entity';
import { Provider } from 'src/common/entities/provider.entity';
import { User } from 'src/common/entities/user.entity';
import { AccountLinksModule } from '../account-links/account-links.module';
import { FinancialProductsModule } from '../financial-products/financial-products.module';
import { PartnerPagesModule } from '../partner-pages/partner-pages.module';
import { ManageOffersHandler } from './features/manageOffers/manage-offers.handler';
import { PartnerOffersController } from './features/manageOffers/partner-offers.controller';
import { ManagePartnersController } from './features/managePartners/manage-partners.controller';
import { ManagePartnersHandler } from './features/managePartners/manage-partners.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Provider, IndexRate]),
    AccountLinksModule,
    FinancialProductsModule,
    PartnerPagesModule,
  ],
  controllers: [PartnerOffersController, ManagePartnersController],
  providers: [ManageOffersHandler, ManagePartnersHandler],
  exports: [ManageOffersHandler],
})
export class PartnersModule {}
