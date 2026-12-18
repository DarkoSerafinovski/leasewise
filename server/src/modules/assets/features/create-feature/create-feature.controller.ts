import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CreateFeatureHandler } from './create-feature.handler';

import { RolesGuard } from '../../../../modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateFeatureDto } from './create-feature.dto';

@Controller('assets')
export class CreateFeatureController {
  constructor(private readonly createFeatureHandler: CreateFeatureHandler) {}

  @Post('features')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateFeatureDto) {
    return this.createFeatureHandler.execute(dto);
  }
}
