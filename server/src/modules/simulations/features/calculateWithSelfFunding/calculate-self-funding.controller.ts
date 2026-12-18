import { Controller, Post, Body } from '@nestjs/common';
import { CalculateSelfFundingHandler } from './calculate-self-funding.handler';
import { CreateSimulationDto } from '../../dto/create-simulation.dto';

@Controller('simulations')
export class CalculateSelfFundingController {
  constructor(
    private readonly calculateSelfFundingHandler: CalculateSelfFundingHandler,
  ) {}

  @Post('self-funding')
  async calculateSelfFunding(@Body() input: CreateSimulationDto) {
    return await this.calculateSelfFundingHandler.execute(input);
  }
}
