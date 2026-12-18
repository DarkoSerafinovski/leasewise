import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CreatePortfolioHandler } from './create-portfolio.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { CreateInvestmentPortfolioDto } from './dtos/create-investment-portfolio.dto';

@Controller('portfolios')
export class CreatePortfolioController {
  constructor(
    private readonly createPortfolioHandler: CreatePortfolioHandler,
  ) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('individual', 'business')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateInvestmentPortfolioDto,
    @CurrentUser('userId') id: string,
  ) {
    return this.createPortfolioHandler.execute(id, dto);
  }
}
