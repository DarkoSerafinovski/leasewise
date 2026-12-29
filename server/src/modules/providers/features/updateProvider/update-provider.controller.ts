import { Controller, Patch, Param, Body, ParseUUIDPipe } from '@nestjs/common';
import { UpdateProviderHandler } from './update-provider.handler';
import { UpdateProviderDto } from './update-provider.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('providers')
export class UpdateProviderController {
  constructor(private readonly updateProviderHandler: UpdateProviderHandler) {}

  @Patch(':id')
  @Roles('admin')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProviderDto,
  ) {
    return this.updateProviderHandler.execute(id, dto);
  }
}
