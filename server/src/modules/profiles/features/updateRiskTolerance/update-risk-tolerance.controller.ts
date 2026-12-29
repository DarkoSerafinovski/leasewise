import { Controller, Patch, Param, Body, ParseIntPipe } from '@nestjs/common';
import { UpdateRiskToleranceHandler } from './update-risk-tolerance.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateRiskToleranceDto } from '../createRiskTolerance/create-risk-tolerance.dto';

@Controller('investment-profiles')
export class UpdateRiskToleranceController {
  constructor(
    private readonly updateRiskToleranceHandler: UpdateRiskToleranceHandler,
  ) {}

  @Patch('risk-levels/:id')
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateRiskToleranceDto>,
  ) {
    return this.updateRiskToleranceHandler.execute(id, dto);
  }
}
