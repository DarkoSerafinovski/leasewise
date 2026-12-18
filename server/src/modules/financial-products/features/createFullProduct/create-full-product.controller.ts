import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CreateFullProductHandler } from './create-full-product.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateFullProductDto } from './create-full-product.dto';

@Controller('financial-products')
export class CreateFullProductController {
  constructor(
    private readonly createFullProductHandler: CreateFullProductHandler,
  ) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateFullProductDto) {
    return this.createFullProductHandler.execute(dto);
  }
}
