import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CreateProviderHandler } from './create-provider.handler';
import { CreateProviderDto } from './create-provider.dto';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('providers')
export class CreateProviderController {
  constructor(private readonly createProviderHandler: CreateProviderHandler) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateProviderDto) {
    return this.createProviderHandler.execute(dto);
  }
}
