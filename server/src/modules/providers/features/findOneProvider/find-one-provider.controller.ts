import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { FindOneProviderHandler } from './find-one-provider.handler';

@Controller('providers')
export class FindOneProviderController {
  constructor(
    private readonly findOneProviderHandler: FindOneProviderHandler,
  ) {}

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.findOneProviderHandler.execute(id);
  }
}
