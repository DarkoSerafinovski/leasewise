import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateSimulationDto } from '../../dto/create-simulation.dto';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { SaveSimulationHandler } from './save-simulation.handler';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { AssertPortfolioAccessHandler } from 'src/modules/portfolios/features/assertPortfolioAccess/assert-portfolio-access.handler';

@Controller('simulations')
export class SaveSimulationController {
  constructor(
    private readonly saveSimulationHandler: SaveSimulationHandler,
    private readonly assertPortfolioAccess: AssertPortfolioAccessHandler,
  ) {}

  @Post('save')
  @HttpCode(HttpStatus.CREATED)
  async saveSimulation(
    @Body() dto: CreateSimulationDto,
    @CurrentUser() user: ActiveUserData,
  ) {
    await this.assertPortfolioAccess.execute(dto.portfolioId, user);
    return await this.saveSimulationHandler.execute(dto, user.userId);
  }
}
