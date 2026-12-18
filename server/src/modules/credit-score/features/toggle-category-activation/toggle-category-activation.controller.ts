import {
  Controller,
  Patch,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ToggleCategoryActivationHandler } from './toggle-category-activation.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('credit-score')
export class ToggleCategoryActivationController {
  constructor(
    private readonly toggleCategoryActivationHandler: ToggleCategoryActivationHandler,
  ) {}

  @Patch('toggle-category/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async toggleActivation(@Param('id', ParseIntPipe) id: number) {
    return this.toggleCategoryActivationHandler.execute(id);
  }
}
