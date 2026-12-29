import { Body, Controller, Post } from '@nestjs/common';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import type { FinancingComparison } from 'src/common/finance/financing-comparison';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { AssertPortfolioAccessHandler } from 'src/modules/portfolios/features/assertPortfolioAccess/assert-portfolio-access.handler';
import { CreateSimulationDto } from '../../dto/create-simulation.dto';
import { CompareWaysHandler } from './compare-ways.handler';

@Controller('simulations')
export class CompareWaysController {
  constructor(
    private readonly compareWays: CompareWaysHandler,
    private readonly assertPortfolioAccess: AssertPortfolioAccessHandler,
  ) {}

  /** Isti uslovi kao za simulaciju; ništa se ne čuva. */
  @Post('compare')
  async handle(
    @Body() input: CreateSimulationDto,
    @CurrentUser() user: ActiveUserData,
  ): Promise<{ comparison: FinancingComparison | null }> {
    await this.assertPortfolioAccess.execute(input.portfolioId, user);
    return { comparison: await this.compareWays.execute(input, user.userId) };
  }
}
