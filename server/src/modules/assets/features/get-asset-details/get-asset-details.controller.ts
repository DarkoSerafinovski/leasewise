import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetAssetDetailsHandler } from './get-asset-details.handler';

@Controller('assets')
export class GetAssetDetailsController {
  constructor(
    private readonly getAssetDetailsHandler: GetAssetDetailsHandler,
  ) {}

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.getAssetDetailsHandler.execute(id);
  }
}
