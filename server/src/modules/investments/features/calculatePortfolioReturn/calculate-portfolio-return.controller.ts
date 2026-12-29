import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { CalculatePortfolioReturnHandler } from './calculate-portfolio-return.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { AssertPortfolioAccessHandler } from 'src/modules/portfolios/features/assertPortfolioAccess/assert-portfolio-access.handler';

@Controller('investments')
export class CalculatePortfolioReturnController {
  constructor(
    private readonly calculatePortfolioReturnHandler: CalculatePortfolioReturnHandler,
    private readonly assertPortfolioAccess: AssertPortfolioAccessHandler,
  ) {}

  @Get(':id/return-projection')
  async getPortfolioReturn(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: ActiveUserData,
  ) {
    await this.assertPortfolioAccess.execute(id, user);
    const result = await this.calculatePortfolioReturnHandler.execute(id);
    return {
      success: true,
      data: result,
    };
  }
}
