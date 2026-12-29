import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { GetUserByIdHandler } from './get-user-by-id.handler';
import { Roles } from 'src/common/decorators/roles.decorator';

@Controller('users')
export class GetUserByIdController {
  constructor(private readonly getUserByIdHandler: GetUserByIdHandler) {}

  @Roles('admin')
  @Get('id/:id')
  async getById(@Param('id', ParseUUIDPipe) id: string) {
    return this.getUserByIdHandler.execute(id);
  }
}
