import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateFullProductHandler } from './create-full-product.handler';
import { Roles } from 'src/common/decorators/roles.decorator';
import type { ActiveUserData } from 'src/common/entities/user.entity';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';
import { CreateFullProductDto } from './create-full-product.dto';

@Controller('financial-products')
export class CreateFullProductController {
  constructor(
    private readonly createFullProductHandler: CreateFullProductHandler,
  ) {}

  @Post()
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateFullProductDto,
    @CurrentUser() user: ActiveUserData,
  ) {
    return this.createFullProductHandler.execute(dto, user);
  }
}
