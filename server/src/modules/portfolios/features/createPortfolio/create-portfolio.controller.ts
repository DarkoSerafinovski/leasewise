import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreatePortfolioHandler } from './create-portfolio.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { CreateInvestmentPortfolioDto } from './dtos/create-investment-portfolio.dto';

@Controller('portfolios')
export class CreatePortfolioController {
  constructor(
    private readonly createPortfolioHandler: CreatePortfolioHandler,
  ) {}

  @Post()
  @Roles('individual', 'business')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateInvestmentPortfolioDto,
    @CurrentUser('userId') id: string,
  ) {
    return this.createPortfolioHandler.execute(id, dto);
  }
}
