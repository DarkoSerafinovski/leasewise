import { Controller, Param, Body, ParseUUIDPipe, Patch } from '@nestjs/common';
import { UpdateFullProductHandler } from './update-full-product.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { UpdateFullProductDto } from './update-full-product.dto';

@Controller('financial-products')
export class UpdateFullProductController {
  constructor(
    private readonly updateFullProductHandler: UpdateFullProductHandler,
  ) {}

  @Roles('admin')
  @Patch(':id')
  async updateFull(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateFullProductDto,
    @CurrentUser() user: ActiveUserData,
  ) {
    return this.updateFullProductHandler.execute(id, dto, user);
  }
}
