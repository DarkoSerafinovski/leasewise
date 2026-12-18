import {
  Controller,
  Param,
  Body,
  ParseUUIDPipe,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { UpdateFullProductHandler } from './update-full-product.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { UpdateFullProductDto } from './update-full-product.dto';

@Controller('financial-products')
export class UpdateFullProductController {
  constructor(
    private readonly updateFullProductHandler: UpdateFullProductHandler,
  ) {}

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Patch(':id')
  async updateFull(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFullProductDto,
  ) {
    return this.updateFullProductHandler.execute(id, dto);
  }
}
