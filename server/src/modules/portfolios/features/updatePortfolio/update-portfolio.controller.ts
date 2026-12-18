import { Controller, Patch, Param, Body, ParseUUIDPipe } from '@nestjs/common';
import { UpdatePortfolioHandler } from './update-portfolio.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { CreateInvestmentPortfolioDto } from '../createPortfolio/dtos/create-investment-portfolio.dto';

@Controller('portfolios')
export class UpdatePortfolioController {
  constructor(
    private readonly updatePortfolioHandler: UpdatePortfolioHandler,
  ) {}

  @Patch(':id')
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser('userId') userId: string,
    @Body() dto: Partial<CreateInvestmentPortfolioDto>,
  ) {
    return this.updatePortfolioHandler.execute(id, userId, dto);
  }
}
