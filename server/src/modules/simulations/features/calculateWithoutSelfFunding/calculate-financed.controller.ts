import { Controller, Post, Body } from '@nestjs/common';
import { CalculateFinancedHandler } from './calculate-financed.handler';
import { CreateSimulationDto } from '../../dto/create-simulation.dto';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { AssertPortfolioAccessHandler } from 'src/modules/portfolios/features/assertPortfolioAccess/assert-portfolio-access.handler';

@Controller('simulations')
export class CalculateFinancedController {
  constructor(
    private readonly calculateFinancedHandler: CalculateFinancedHandler,
    private readonly assertPortfolioAccess: AssertPortfolioAccessHandler,
  ) {}

  @Post('financed')
  async runFinancedSimulation(
    @Body() dto: CreateSimulationDto,
    @CurrentUser() user: ActiveUserData,
  ) {
    await this.assertPortfolioAccess.execute(dto.portfolioId, user);
    return await this.calculateFinancedHandler.execute(dto, user.userId);
  }
}
