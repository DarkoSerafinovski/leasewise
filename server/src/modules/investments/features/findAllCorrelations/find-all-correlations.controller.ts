import { Controller, Get, Query } from '@nestjs/common';
import { FindAllCorrelationsHandler } from './find-all-correlations.handler';

@Controller('investments')
export class FindAllCorrelationsController {
  constructor(
    private readonly findAllCorrelationsHandler: FindAllCorrelationsHandler,
  ) {}

  @Get('correlations')
  async findAll(@Query('page') page: string = '1') {
    const pageNumber = parseInt(page, 10) || 1;
    return this.findAllCorrelationsHandler.execute(pageNumber, 5);
  }
}
