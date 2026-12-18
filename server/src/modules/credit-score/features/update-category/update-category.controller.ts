import {
  Controller,
  Patch,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { UpdateCategoryHandler } from './update-category.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UpdateCreditScoreCategoryDto } from './update-category.dto';

@Controller('credit-score')
export class UpdateCategoryController {
  constructor(private readonly updateCategoryHandler: UpdateCategoryHandler) {}

  @Patch('update-category/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCreditScoreCategoryDto,
  ) {
    return this.updateCategoryHandler.execute(id, dto);
  }
}
