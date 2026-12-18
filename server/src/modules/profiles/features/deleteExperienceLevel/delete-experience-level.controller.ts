import {
  Controller,
  Delete,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { DeleteExperienceLevelHandler } from './delete-experience-level.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('investment-profiles')
export class DeleteExperienceLevelController {
  constructor(
    private readonly deleteExperienceLevelHandler: DeleteExperienceLevelHandler,
  ) {}

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Delete('experience-levels/:id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.deleteExperienceLevelHandler.execute(id);
  }
}
