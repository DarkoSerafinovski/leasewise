import {
  Controller,
  Put,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UpdateFeatureHandler } from './update-feature.handler';

import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UpdateFeatureDto } from './update-feature.dto';

@Controller('assets')
export class UpdateFeatureController {
  constructor(private readonly updateFeatureHandler: UpdateFeatureHandler) {}

  @Put('features/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string | number,
    @Body() dto: UpdateFeatureDto,
  ) {
    return this.updateFeatureHandler.execute(id, dto);
  }
}
