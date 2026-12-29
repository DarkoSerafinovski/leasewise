import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import type { Recommendations } from 'src/common/finance/recommendations';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { AssertPortfolioAccessHandler } from 'src/modules/portfolios/features/assertPortfolioAccess/assert-portfolio-access.handler';
import { CreateSimulationDto } from '../../dto/create-simulation.dto';
import { BuildRecommendationsHandler } from './build-recommendations.handler';

@Controller('simulations')
export class BuildRecommendationsController {
  constructor(
    private readonly buildRecommendations: BuildRecommendationsHandler,
    private readonly assertPortfolioAccess: AssertPortfolioAccessHandler,
  ) {}

  /** Isti uslovi kao za simulaciju; ništa se ne čuva. */
  @Post('recommendations')
  @HttpCode(200)
  async handle(
    @Body() input: CreateSimulationDto,
    @CurrentUser() user: ActiveUserData,
  ): Promise<{ recommendations: Recommendations | null }> {
    await this.assertPortfolioAccess.execute(input.portfolioId, user);
    return { recommendations: await this.buildRecommendations.execute(input) };
  }
}
