import { Controller, Delete, Param, ParseUUIDPipe } from '@nestjs/common';
import { RemoveIndexRateHandler } from './remove-index-rate.handler';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('index-rates')
export class RemoveIndexRateController {
  constructor(
    private readonly removeIndexRateHandler: RemoveIndexRateHandler,
  ) {}

  @Delete(':id')
  @Roles('admin')
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.removeIndexRateHandler.execute(id);
  }
}
