import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { Public } from 'src/modules/auth/decorators/public.decorator';
import { VEHICLE_COST_RATE_LIMIT } from '../calculateVehicleCost/calculate-vehicle-cost.controller';
import { FindSimilarVehiclesDto } from './find-similar-vehicles.dto';
import { FindSimilarVehiclesHandler } from './find-similar-vehicles.handler';

@Controller('market')
export class FindSimilarVehiclesController {
  constructor(private readonly handler: FindSimilarVehiclesHandler) {}

  @Public()
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: VEHICLE_COST_RATE_LIMIT })
  @Get('similar-vehicles')
  find(@Query() dto: FindSimilarVehiclesDto) {
    return this.handler.execute(dto);
  }
}
