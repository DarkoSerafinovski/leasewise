import { Controller, Patch, Param, Body, ParseUUIDPipe } from '@nestjs/common';
import { UpdateIndexRateHandler } from './update-index-rate.handler';
import { UpdateIndexRateDto } from './update-index-rate.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('index-rates')
export class UpdateIndexRateController {
  constructor(
    private readonly updateIndexRateHandler: UpdateIndexRateHandler,
  ) {}

  @Patch(':id')
  @Roles('admin')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateIndexRateDto,
  ) {
    return this.updateIndexRateHandler.execute(id, dto);
  }
}
