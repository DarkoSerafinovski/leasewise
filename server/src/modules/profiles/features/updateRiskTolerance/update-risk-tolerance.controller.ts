import {
  Controller,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { UpdateRiskToleranceHandler } from './update-risk-tolerance.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateRiskToleranceDto } from '../createRiskTolerance/create-risk-tolerance.dto';

@Controller('investment-profiles')
export class UpdateRiskToleranceController {
  constructor(
    private readonly updateRiskToleranceHandler: UpdateRiskToleranceHandler,
  ) {}

  @Patch('risk-levels/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateRiskToleranceDto>,
  ) {
    return this.updateRiskToleranceHandler.execute(id, dto);
  }
}
