import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { Financing } from 'src/common/entities/financing.entity';
import { Notification } from 'src/common/entities/notification.entity';
import { MailModule } from 'src/common/mail/mail.module';
import { IndexRatesModule } from '../index-rates/index-rates.module';
import { FinancingsController } from './features/manageFinancings/financings.controller';
import { ManageFinancingsHandler } from './features/manageFinancings/manage-financings.handler';
import { MonitorFinancingsHandler } from './features/monitorFinancings/monitor-financings.handler';
import { MonitoringScheduler } from './features/monitorFinancings/monitoring.scheduler';
import { RefinancingOffersService } from './refinancing-offers.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Financing, Notification, FinancialProduct]),
    IndexRatesModule,
    MailModule,
  ],
  controllers: [FinancingsController],
  providers: [
    ManageFinancingsHandler,
    MonitorFinancingsHandler,
    MonitoringScheduler,
    RefinancingOffersService,
  ],
  exports: [ManageFinancingsHandler],
})
export class FinancingsModule {}
