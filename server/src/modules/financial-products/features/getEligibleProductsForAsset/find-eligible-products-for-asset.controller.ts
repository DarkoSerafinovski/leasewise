import { Controller, Get, Param, Query, ParseUUIDPipe } from '@nestjs/common';
import { FindEligibleProductsForAssetHandler } from './find-eligible-products-for-asset.handler';
import { GetEligibleProductsFilterDto } from './get-eligible-products-filter.dto';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('financial-products')
export class FindEligibleProductsForAssetController {
  constructor(
    private readonly findEligibleProductsForAssetHandler: FindEligibleProductsForAssetHandler,
  ) {}

  @Get(':assetId/eligible-products')
  async findEligibleProducts(
    @Param('assetId', ParseUUIDPipe) assetId: string,
    @Query() filters: GetEligibleProductsFilterDto,
    @CurrentUser('userId') userId: string,
  ) {
    return this.findEligibleProductsForAssetHandler.execute(
      assetId,
      filters,
      userId,
    );
  }
}
