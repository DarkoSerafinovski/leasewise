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
import { VEHICLE_COST_RATE_LIMIT } from '../calculateVehicleCost/calculate-vehicle-cost.controller';
import { FindAffordableVehiclesDto } from './find-affordable-vehicles.dto';
import { FindAffordableVehiclesHandler } from './find-affordable-vehicles.handler';

@Controller('market')
export class FindAffordableVehiclesController {
  constructor(private readonly handler: FindAffordableVehiclesHandler) {}

  /** POST, da ušteđevina ne bi završila u adresi i logovima. Ništa se ne čuva. */
  @Public()
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: VEHICLE_COST_RATE_LIMIT })
  @Post('affordable-vehicles')
  @HttpCode(HttpStatus.OK)
  find(@Body() dto: FindAffordableVehiclesDto) {
    return this.handler.execute(dto);
  }
}
