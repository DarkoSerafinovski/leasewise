import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { AnalyticsQueryDto } from '../../analytics-query.dto';
import { AdminAnalyticsHandler } from './admin-analytics.handler';

@Controller('analytics')
export class AdminAnalyticsController {
  constructor(private readonly handler: AdminAnalyticsHandler) {}

  @Get()
  @Roles('admin')
  find(@Query() { days }: AnalyticsQueryDto) {
    return this.handler.execute(days);
  }
}
