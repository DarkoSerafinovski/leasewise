import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CreateCategoryHandler } from './create-category.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateCreditScoreCategoryDto } from './create-category.dto';

@Controller('credit-score')
export class CreateCategoryController {
  constructor(private readonly createCategoryHandler: CreateCategoryHandler) {}

  @Post('category')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateCreditScoreCategoryDto) {
    return this.createCategoryHandler.execute(dto);
  }
}
