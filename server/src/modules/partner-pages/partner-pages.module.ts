import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { PartnerPage } from 'src/common/entities/partner-page.entity';
import { User } from 'src/common/entities/user.entity';
import { DocumentsModule } from '../documents/documents.module';
import { ManagePageController } from './features/managePage/manage-page.controller';
import { ManagePageHandler } from './features/managePage/manage-page.handler';
import { PublicPageController } from './features/publicPage/public-page.controller';
import { PublicPageHandler } from './features/publicPage/public-page.handler';
import { PageOffersService } from './page-offers.service';
import { PartnerPagesService } from './partner-pages.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PartnerPage, User, FinancialProduct]),
    DocumentsModule,
  ],
  controllers: [ManagePageController, PublicPageController],
  providers: [
    PartnerPagesService,
    PageOffersService,
    ManagePageHandler,
    PublicPageHandler,
  ],
  exports: [PartnerPagesService],
})
export class PartnerPagesModule {}
