import { Controller, Post, Body } from '@nestjs/common';
import { CalculateSelfFundingHandler } from './calculate-self-funding.handler';
import { CreateSimulationDto } from '../../dto/create-simulation.dto';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { AssertPortfolioAccessHandler } from 'src/modules/portfolios/features/assertPortfolioAccess/assert-portfolio-access.handler';

@Controller('simulations')
export class CalculateSelfFundingController {
  constructor(
    private readonly calculateSelfFundingHandler: CalculateSelfFundingHandler,
    private readonly assertPortfolioAccess: AssertPortfolioAccessHandler,
  ) {}

  @Post('self-funding')
  async calculateSelfFunding(
    @Body() input: CreateSimulationDto,
    @CurrentUser() user: ActiveUserData,
  ) {
    await this.assertPortfolioAccess.execute(input.portfolioId, user);
    return await this.calculateSelfFundingHandler.execute(input, user.userId);
  }
}
