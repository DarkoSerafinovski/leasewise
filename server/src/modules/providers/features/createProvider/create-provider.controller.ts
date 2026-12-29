import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { CreateProviderHandler } from './create-provider.handler';
import { CreateProviderDto } from './create-provider.dto';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('providers')
export class CreateProviderController {
  constructor(private readonly createProviderHandler: CreateProviderHandler) {}

  @Post()
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateProviderDto) {
    return this.createProviderHandler.execute(dto);
  }
}
