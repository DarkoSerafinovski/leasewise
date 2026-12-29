import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { Public } from 'src/modules/auth/decorators/public.decorator';
import { CalculateVehicleCostDto } from './calculate-vehicle-cost.dto';
import { CalculateVehicleCostHandler } from './calculate-vehicle-cost.handler';

/** Kalkulator šalje zahtev posle svake izmene unosa, pa je limit širi. */
export const VEHICLE_COST_RATE_LIMIT = { limit: 90, ttl: 60_000 };

@Controller('market')
export class CalculateVehicleCostController {
  constructor(private readonly handler: CalculateVehicleCostHandler) {}

  @Public()
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: VEHICLE_COST_RATE_LIMIT })
  @Post('vehicle-cost')
  @HttpCode(HttpStatus.OK)
  calculate(@Body() dto: CalculateVehicleCostDto) {
    return this.handler.execute(dto);
  }
}
