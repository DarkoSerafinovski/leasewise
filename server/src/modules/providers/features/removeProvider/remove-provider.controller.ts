import { Controller, Delete, Param, ParseUUIDPipe } from '@nestjs/common';
import { RemoveProviderHandler } from './remove-provider.handler';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('providers')
export class RemoveProviderController {
  constructor(private readonly removeProviderHandler: RemoveProviderHandler) {}

  @Delete(':id')
  @Roles('admin')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.removeProviderHandler.execute(id);
  }
}
