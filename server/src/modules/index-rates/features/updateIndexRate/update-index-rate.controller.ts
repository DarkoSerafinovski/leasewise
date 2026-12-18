import { Controller, Patch, Param, Body, ParseUUIDPipe } from '@nestjs/common';
import { UpdateIndexRateHandler } from './update-index-rate.handler';
import { UpdateIndexRateDto } from './update-index-rate.dto';

@Controller('index-rates')
export class UpdateIndexRateController {
  constructor(
    private readonly updateIndexRateHandler: UpdateIndexRateHandler,
  ) {}

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateIndexRateDto,
  ) {
    return this.updateIndexRateHandler.execute(id, dto);
  }
}
