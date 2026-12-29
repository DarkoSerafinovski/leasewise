import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateCorrelationHandler } from './create-correlation.handler';
import { CreateCorrelationDto } from './create-correlation.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('investments')
export class CreateCorrelationController {
  constructor(
    private readonly createCorrelationHandler: CreateCorrelationHandler,
  ) {}

  @Post('correlations')
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateCorrelationDto) {
    return this.createCorrelationHandler.execute(dto);
  }
}
