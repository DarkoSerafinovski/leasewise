import { Controller, Patch, Param, Body, ParseUUIDPipe } from '@nestjs/common';
import { UpdateCorrelationHandler } from './update-correlation.handler';
import { UpdateCorrelationDto } from './update-correlation.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('investments')
export class UpdateCorrelationController {
  constructor(
    private readonly updateCorrelationHandler: UpdateCorrelationHandler,
  ) {}

  @Patch('correlations/:id')
  @Roles('admin')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCorrelationDto,
  ) {
    return this.updateCorrelationHandler.execute(
      id,
      dto.correlation_coefficient,
    );
  }
}
