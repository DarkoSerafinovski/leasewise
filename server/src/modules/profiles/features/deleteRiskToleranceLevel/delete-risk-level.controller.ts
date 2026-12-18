import {
  Controller,
  Delete,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { DeleteRiskLevelHandler } from './delete-risk-level.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('investment-profiles')
export class DeleteRiskLevelController {
  constructor(
    private readonly deleteRiskLevelHandler: DeleteRiskLevelHandler,
  ) {}

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Delete('risk-levels/:id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.deleteRiskLevelHandler.execute(id);
  }
}
