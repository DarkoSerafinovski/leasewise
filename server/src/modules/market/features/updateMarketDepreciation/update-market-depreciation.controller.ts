import {
  Controller,
  Patch,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { UpdateMarketDepreciationHandler } from './update-market-depreciation.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UpdateMarketDepreciationDto } from './update-market-depreciation.dto';

@Controller('market')
export class UpdateMarketDepreciationController {
  constructor(
    private readonly updateMarketDepreciationHandler: UpdateMarketDepreciationHandler,
  ) {}

  @Patch('categories/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMarketDepreciationDto,
  ) {
    return this.updateMarketDepreciationHandler.execute(id, dto);
  }
}
