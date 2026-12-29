import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateMarketDepreciationHandler } from './create-market-depreciation.handler';
import { CreateMarketDepreciationDto } from './create-market-depreciation.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('market')
export class CreateMarketDepreciationController {
  constructor(
    private readonly createMarketDepreciationHandler: CreateMarketDepreciationHandler,
  ) {}

  @Post('categories')
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateMarketDepreciationDto) {
    return this.createMarketDepreciationHandler.execute(dto);
  }
}
