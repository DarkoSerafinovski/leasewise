import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { FindOneProductHandler } from './find-one-product.handler';

@Controller('financial-products')
export class FindOneProductController {
  constructor(private readonly findOneProductHandler: FindOneProductHandler) {}

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.findOneProductHandler.execute(id);
  }
}
