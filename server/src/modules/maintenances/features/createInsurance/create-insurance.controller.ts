import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateInsuranceHandler } from './create-insurance.handler';
import { CreateInsuranceDto } from './create-insurance.dto';

@Controller('maintenances')
export class CreateInsuranceController {
  constructor(
    private readonly createInsuranceHandler: CreateInsuranceHandler,
  ) {}

  @Post('insurance')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateInsuranceDto) {
    return this.createInsuranceHandler.execute(dto);
  }
}
