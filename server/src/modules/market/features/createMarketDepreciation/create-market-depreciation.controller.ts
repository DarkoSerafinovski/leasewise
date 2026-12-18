import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CreateMarketDepreciationHandler } from './create-market-depreciation.handler';
import { CreateMarketDepreciationDto } from './create-market-depreciation.dto';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('market')
export class CreateMarketDepreciationController {
  constructor(
    private readonly createMarketDepreciationHandler: CreateMarketDepreciationHandler,
  ) {}

  @Post('categories')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateMarketDepreciationDto) {
    return this.createMarketDepreciationHandler.execute(dto);
  }
}
