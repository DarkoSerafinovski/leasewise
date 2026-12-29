import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { FindOnePortfolioHandler } from './find-one-portfolio.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { assertOwnerOrAdmin } from 'src/common/auth/ownership';

@Controller('portfolios')
export class FindOnePortfolioController {
  constructor(
    private readonly findOnePortfolioHandler: FindOnePortfolioHandler,
  ) {}

  @Get(':id')
  async findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
    @CurrentUser() user: ActiveUserData,
  ) {
    const portfolio = await this.findOnePortfolioHandler.execute(id);
    assertOwnerOrAdmin(user, portfolio.user_id);
    return portfolio;
  }
}
