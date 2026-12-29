import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateFeatureHandler } from './create-feature.handler';

import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateFeatureDto } from './create-feature.dto';

@Controller('assets')
export class CreateFeatureController {
  constructor(private readonly createFeatureHandler: CreateFeatureHandler) {}

  @Post('features')
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateFeatureDto) {
    return this.createFeatureHandler.execute(dto);
  }
}
