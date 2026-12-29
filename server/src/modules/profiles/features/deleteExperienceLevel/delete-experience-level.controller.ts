import { Controller, Delete, Param, ParseIntPipe } from '@nestjs/common';
import { DeleteExperienceLevelHandler } from './delete-experience-level.handler';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('investment-profiles')
export class DeleteExperienceLevelController {
  constructor(
    private readonly deleteExperienceLevelHandler: DeleteExperienceLevelHandler,
  ) {}

  @Roles('admin')
  @Delete('experience-levels/:id')
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.deleteExperienceLevelHandler.execute(id);
  }
}
