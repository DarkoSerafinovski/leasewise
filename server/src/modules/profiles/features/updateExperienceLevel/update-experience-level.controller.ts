import { Controller, Patch, Param, Body, ParseIntPipe } from '@nestjs/common';
import { UpdateExperienceLevelHandler } from './update-experience-level.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateExperienceLevelDto } from '../createExperienceLevel/create-experience-level.dto';

@Controller('investment-profiles')
export class UpdateExperienceLevelController {
  constructor(
    private readonly updateExperienceLevelHandler: UpdateExperienceLevelHandler,
  ) {}

  @Patch('experience-levels/:id')
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateExperienceLevelDto>,
  ) {
    return this.updateExperienceLevelHandler.execute(id, dto);
  }
}
