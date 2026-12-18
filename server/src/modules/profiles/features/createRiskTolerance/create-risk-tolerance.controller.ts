import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CreateRiskToleranceHandler } from './create-risk-tolerance.handler';
import { CreateRiskToleranceDto } from './create-risk-tolerance.dto';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('investment-profiles')
export class CreateRiskToleranceController {
  constructor(
    private readonly createRiskToleranceHandler: CreateRiskToleranceHandler,
  ) {}

  @Post('risks')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateRiskToleranceDto) {
    return this.createRiskToleranceHandler.execute(dto);
  }
}
