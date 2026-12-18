import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CreateFullInstrumentHandler } from './create-full-instrument.handler';
import { CreateFullInstrumentDto } from './create-full-instrument.dto';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('investments')
export class CreateFullInstrumentController {
  constructor(
    private readonly createFullInstrumentHandler: CreateFullInstrumentHandler,
  ) {}

  @Post('full')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateFullInstrumentDto) {
    return this.createFullInstrumentHandler.execute(dto);
  }
}
