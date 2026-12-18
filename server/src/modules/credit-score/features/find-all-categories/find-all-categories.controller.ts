import { Controller, Get } from '@nestjs/common';
import { FindAllCategoriesHandler } from './find-all-categories.handler';

@Controller('credit-score')
export class FindAllCategoriesController {
  constructor(
    private readonly findAllCategoriesHandler: FindAllCategoriesHandler,
  ) {}

  @Get('category')
  async findAll() {
    return this.findAllCategoriesHandler.execute();
  }
}
