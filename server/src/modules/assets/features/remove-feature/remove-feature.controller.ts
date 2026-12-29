import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
} from '@nestjs/common';
import { RemoveFeatureHandler } from './remove-feature.handler';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('assets')
export class RemoveFeatureController {
  constructor(private readonly removeFeatureHandler: RemoveFeatureHandler) {}

  @Delete('features/:id')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string | number) {
    return this.removeFeatureHandler.execute(id);
  }
}
