import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateCorrelationHandler } from './create-correlation.handler';
import { CreateCorrelationDto } from './create-correlation.dto';

@Controller('investments')
export class CreateCorrelationController {
  constructor(
    private readonly createCorrelationHandler: CreateCorrelationHandler,
  ) {}

  @Post('correlations')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateCorrelationDto) {
    return this.createCorrelationHandler.execute(dto);
  }
}
