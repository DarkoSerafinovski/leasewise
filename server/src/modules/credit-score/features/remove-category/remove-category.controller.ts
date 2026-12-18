import {
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { RemoveCategoryHandler } from './remove-category.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('credit-score')
export class RemoveCategoryController {
  constructor(private readonly removeCategoryHandler: RemoveCategoryHandler) {}

  @Delete('delete-category/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.removeCategoryHandler.execute(id);
  }
}
