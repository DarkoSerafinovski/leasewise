import {
  Controller,
  Get,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { GetUserByIdHandler } from './get-user-by-id.handler';
import { RolesGuard } from 'src/modules/auth/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('users')
export class GetUserByIdController {
  constructor(private readonly getUserByIdHandler: GetUserByIdHandler) {}

  @UseGuards(RolesGuard)
  @Roles('admin')
  @Get('id/:id')
  async getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.getUserByIdHandler.execute(id);
  }
}
