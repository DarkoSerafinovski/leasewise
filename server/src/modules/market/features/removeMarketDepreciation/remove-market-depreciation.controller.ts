import {
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { RemoveMarketDepreciationHandler } from './remove-market-depreciation.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('market')
export class RemoveMarketDepreciationController {
  constructor(
    private readonly removeMarketDepreciationHandler: RemoveMarketDepreciationHandler,
  ) {}

  @Delete('categories/:id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.removeMarketDepreciationHandler.execute(id);
  }
}
