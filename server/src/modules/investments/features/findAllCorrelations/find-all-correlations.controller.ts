import {
  Controller,
  Get,
  ParseEnumPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import {
  CorrelationSort,
  FindAllCorrelationsHandler,
} from './find-all-correlations.handler';

@Controller('investments')
export class FindAllCorrelationsController {
  constructor(
    private readonly findAllCorrelationsHandler: FindAllCorrelationsHandler,
  ) {}

  @Get('correlations')
  async findAll(
    @Query('page') page: string = '1',
    @Query('instrumentId', new ParseUUIDPipe({ optional: true }))
    instrumentId?: string,
    @Query('otherInstrumentId', new ParseUUIDPipe({ optional: true }))
    otherInstrumentId?: string,
    @Query('sort', new ParseEnumPipe(CorrelationSort, { optional: true }))
    sort?: CorrelationSort,
  ) {
    const pageNumber = parseInt(page, 10) || 1;
    return this.findAllCorrelationsHandler.execute(
      pageNumber,
      10,
      instrumentId,
      otherInstrumentId,
      sort,
    );
  }
}
