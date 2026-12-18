import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { FindOneCategoryHandler } from './find-one-category.handler';

@Controller('credit-score')
export class FindOneCategoryController {
  constructor(
    private readonly findOneCategoryHandler: FindOneCategoryHandler,
  ) {}

  @Get('category/:id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.findOneCategoryHandler.execute(id);
  }
}
