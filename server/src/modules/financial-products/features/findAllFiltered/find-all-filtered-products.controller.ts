import { Controller, Get, Query } from '@nestjs/common';
import { FindAllFilteredProductsHandler } from './find-all-filtered-products.handler';
import { AdminProductFilterDto } from './admin-product-filter.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('financial-products')
export class FindAllFilteredProductsController {
  constructor(
    private readonly findAllFilteredProductsHandler: FindAllFilteredProductsHandler,
  ) {}

  @Get('admin/filtered')
  @Roles('admin')
  async findAllFiltered(@Query() filters: AdminProductFilterDto) {
    return this.findAllFilteredProductsHandler.execute(filters);
  }
}
