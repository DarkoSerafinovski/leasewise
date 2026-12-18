import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { FindOnePortfolioHandler } from './find-one-portfolio.handler';

@Controller('portfolios')
export class FindOnePortfolioController {
  constructor(
    private readonly findOnePortfolioHandler: FindOnePortfolioHandler,
  ) {}

  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.findOnePortfolioHandler.execute(id);
  }
}
