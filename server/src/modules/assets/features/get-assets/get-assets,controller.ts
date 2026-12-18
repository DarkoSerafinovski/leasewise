import { Controller, Get, Query } from '@nestjs/common';
import { GetAssetsFilterDto } from 'src/common/entities/get-assets-filter.dto';
import { GetAssetsHandler } from './get-assets.handler';

@Controller('assets')
export class GetAssetsController {
  constructor(private readonly getAssetsHandler: GetAssetsHandler) {}

  @Get()
  async findAll(@Query() filters: GetAssetsFilterDto) {
    return await this.getAssetsHandler.execute(filters);
  }
}
