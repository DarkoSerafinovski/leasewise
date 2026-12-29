import { Controller, Get, Param } from '@nestjs/common';
import { GetSimulationDetailsHandler } from './get-simulation-details.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('simulations')
export class GetSimulationDetailsController {
  constructor(private readonly handler: GetSimulationDetailsHandler) {}

  @Get(':id')
  async handle(@Param('id') id: string, @CurrentUser('userId') userId: string) {
    return await this.handler.executeWithTimeline(id, userId);
  }
}
