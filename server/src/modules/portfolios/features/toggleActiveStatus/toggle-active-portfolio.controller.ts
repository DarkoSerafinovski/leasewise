import { Controller, Patch, Param, ParseUUIDPipe } from '@nestjs/common';
import { ToggleActivePortfolioHandler } from './toggle-active-portfolio.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('portfolios')
export class ToggleActivePortfolioController {
  constructor(
    private readonly toggleActivePortfolioHandler: ToggleActivePortfolioHandler,
  ) {}

  @Patch(':id/activate')
  async toggleActive(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.toggleActivePortfolioHandler.execute(id, userId);
  }
}
