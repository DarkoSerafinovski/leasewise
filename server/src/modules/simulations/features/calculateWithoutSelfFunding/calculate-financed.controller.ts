import { Controller, Post, Body } from '@nestjs/common';
import { CalculateFinancedHandler } from './calculate-financed.handler';
import { CreateSimulationDto } from '../../dto/create-simulation.dto';

@Controller('simulations')
export class CalculateFinancedController {
  constructor(
    private readonly calculateFinancedHandler: CalculateFinancedHandler,
  ) {}

  @Post('financed')
  async runFinancedSimulation(@Body() dto: CreateSimulationDto) {
    return await this.calculateFinancedHandler.execute(dto);
  }
}
