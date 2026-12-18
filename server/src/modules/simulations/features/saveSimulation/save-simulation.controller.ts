import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateSimulationDto } from '../../dto/create-simulation.dto';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { SaveSimulationHandler } from './save-simulation.handler';

@Controller('simulations')
export class SaveSimulationController {
  constructor(private readonly saveSimulationHandler: SaveSimulationHandler) {}

  @Post('save')
  @HttpCode(HttpStatus.CREATED)
  async saveSimulation(
    @Body() dto: CreateSimulationDto,
    @CurrentUser('userId') id: string,
  ) {
    return await this.saveSimulationHandler.execute(dto, id);
  }
}
