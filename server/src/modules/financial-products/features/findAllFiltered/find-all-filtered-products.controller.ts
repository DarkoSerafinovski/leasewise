import { Controller, Get, Query } from '@nestjs/common';
import { FindAllFilteredProductsHandler } from './find-all-filtered-products.handler';
import { AdminProductFilterDto } from './admin-product-filter.dto';

@Controller('financial-products')
export class FindAllFilteredProductsController {
  constructor(
    private readonly findAllFilteredProductsHandler: FindAllFilteredProductsHandler,
  ) {}

  @Get('admin/filtered')
  async findAllFiltered(@Query() filters: AdminProductFilterDto) {
    return this.findAllFilteredProductsHandler.execute(filters);
  }
}
