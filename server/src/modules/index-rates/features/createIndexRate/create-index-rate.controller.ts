import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CreateIndexRateHandler } from './create-index-rate.handler';
import { CreateIndexRateDto } from './create-index-rate.dto';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('index-rates')
export class CreateIndexRateController {
  constructor(
    private readonly createIndexRateHandler: CreateIndexRateHandler,
  ) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateIndexRateDto) {
    return this.createIndexRateHandler.execute(dto);
  }
}
