import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateInsuranceHandler } from './create-insurance.handler';
import { CreateInsuranceDto } from './create-insurance.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('maintenances')
export class CreateInsuranceController {
  constructor(
    private readonly createInsuranceHandler: CreateInsuranceHandler,
  ) {}

  @Post('insurance')
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateInsuranceDto) {
    return this.createInsuranceHandler.execute(dto);
  }
}
