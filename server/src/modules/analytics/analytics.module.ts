import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DailyCount } from 'src/common/entities/daily-count.entity';
import { PartnerPage } from 'src/common/entities/partner-page.entity';
import { ProductCondition } from 'src/common/entities/product-condition.entity';
import { Provider } from 'src/common/entities/provider.entity';
import { PartnerPagesModule } from '../partner-pages/partner-pages.module';
import { AnalyticsQueries } from './analytics-queries.service';
import { AdminAnalyticsController } from './features/adminAnalytics/admin-analytics.controller';
import { AdminAnalyticsHandler } from './features/adminAnalytics/admin-analytics.handler';
import { PartnerAnalyticsController } from './features/partnerAnalytics/partner-analytics.controller';
import { PartnerAnalyticsHandler } from './features/partnerAnalytics/partner-analytics.handler';
import { RecordEventController } from './features/recordEvents/record-event.controller';
import { RecordEventHandler } from './features/recordEvents/record-event.handler';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DailyCount,
      PartnerPage,
      ProductCondition,
      Provider,
    ]),
    PartnerPagesModule,
  ],
  controllers: [
    RecordEventController,
    PartnerAnalyticsController,
    AdminAnalyticsController,
  ],
  providers: [
    AnalyticsQueries,
    RecordEventHandler,
    PartnerAnalyticsHandler,
    AdminAnalyticsHandler,
  ],
})
export class AnalyticsModule {}
