import { Controller, Get, Query } from '@nestjs/common';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { AnalyticsQueryDto } from '../../analytics-query.dto';
import { PartnerAnalyticsHandler } from './partner-analytics.handler';

@Controller('partner/analytics')
@Roles('partner', 'salon')
export class PartnerAnalyticsController {
  constructor(private readonly handler: PartnerAnalyticsHandler) {}

  @Get()
  find(
    @CurrentUser('userId') userId: string,
    @Query() { days }: AnalyticsQueryDto,
  ) {
    return this.handler.execute(userId, days);
  }
}
