import {
  Controller,
  DefaultValuePipe,
  Get,
  ParseEnumPipe,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { AssetType } from 'src/common/entities/asset.entity';
import { GetUserSimulationsHandler } from './get-user-simulations.handler';

const MAX_PAGE_SIZE = 50;

@Controller('simulations')
export class GetUserSimulationsController {
  constructor(private readonly handler: GetUserSimulationsHandler) {}

  /** Simulacije ulogovanog korisnika, najnovije prve (`?page=1&limit=10&assetType=vehicle`). */
  @Get()
  async handle(
    @CurrentUser('userId') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('assetType', new ParseEnumPipe(AssetType, { optional: true }))
    assetType?: AssetType,
  ) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(Math.max(1, limit), MAX_PAGE_SIZE);
    return await this.handler.execute(id, safePage, safeLimit, assetType);
  }
}
