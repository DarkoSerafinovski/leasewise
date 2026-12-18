import {
  Controller,
  Delete,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { RemoveProviderHandler } from './remove-provider.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('providers')
export class RemoveProviderController {
  constructor(private readonly removeProviderHandler: RemoveProviderHandler) {}

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.removeProviderHandler.execute(id);
  }
}
