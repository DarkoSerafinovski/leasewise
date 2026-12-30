import { Type } from 'class-transformer';
import { IsIn, IsOptional } from 'class-validator';
import { PERIOD_DAYS, type PeriodDays } from './period';

export class AnalyticsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsIn(PERIOD_DAYS, { message: 'Izaberite 30, 91 ili 364 dana.' })
  days?: PeriodDays;
}
