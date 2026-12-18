import { Controller, Get } from '@nestjs/common';
import { FindAllProductsHandler } from './find-all-products.handler';

@Controller('financial-products')
export class FindAllProductsController {
  constructor(
    private readonly findAllProductsHandler: FindAllProductsHandler,
  ) {}

  @Get()
  async findAll() {
    return this.findAllProductsHandler.execute();
  }
}
