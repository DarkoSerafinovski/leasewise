import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inquiry } from 'src/common/entities/inquiry.entity';
import { User } from 'src/common/entities/user.entity';
import { MailModule } from 'src/common/mail/mail.module';
import { UserContextModule } from 'src/common/user-context/user-context.module';
import { AssetsModule } from '../assets/assets.module';
import { FinancialProductsModule } from '../financial-products/financial-products.module';
import { PartnersModule } from '../partners/partners.module';
import { InquiriesController } from './features/manageInquiries/inquiries.controller';
import { ManageInquiriesHandler } from './features/manageInquiries/manage-inquiries.handler';
import { PartnerInquiriesController } from './features/partnerInquiries/partner-inquiries.controller';
import { PartnerInquiriesHandler } from './features/partnerInquiries/partner-inquiries.handler';
import { InquiryNotifier } from './inquiry-notifier.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Inquiry, User]),
    AssetsModule,
    FinancialProductsModule,
    MailModule,
    PartnersModule,
    UserContextModule,
  ],
  controllers: [InquiriesController, PartnerInquiriesController],
  providers: [ManageInquiriesHandler, PartnerInquiriesHandler, InquiryNotifier],
})
export class InquiriesModule {}
