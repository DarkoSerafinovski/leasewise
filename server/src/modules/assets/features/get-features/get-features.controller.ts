import { Controller, Get, Query } from '@nestjs/common';
import { GetFeaturesHandler } from './get-features.handler';
import { GetFeaturesFilterDto } from './get-features.dto';

@Controller('assets')
export class GetFeaturesController {
  constructor(private readonly getFeaturesHandler: GetFeaturesHandler) {}

  @Get('features')
  async findAll(@Query() filter: GetFeaturesFilterDto) {
    return this.getFeaturesHandler.execute(filter);
  }
}
