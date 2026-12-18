import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { CreateExperienceLevelHandler } from './create-experience-level.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { CreateExperienceLevelDto } from './create-experience-level.dto';

@Controller('investment-profiles')
export class CreateExperienceLevelController {
  constructor(
    private readonly createExperienceLevelHandler: CreateExperienceLevelHandler,
  ) {}

  @Post('experiences')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateExperienceLevelDto) {
    return this.createExperienceLevelHandler.execute(dto);
  }
}
