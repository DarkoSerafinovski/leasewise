import { Controller, Get } from '@nestjs/common';
import { GetUserByIdHandler } from '../getUserById/get-user-by-id.handler';
import { CurrentUser } from 'src/modules/auth/decorators/current-user.decorator';

@Controller('users')
export class GetMeController {
  constructor(private readonly getUserByIdHandler: GetUserByIdHandler) {}

  @Get('me')
  async getMe(@CurrentUser('userId') id: string) {
    return this.getUserByIdHandler.execute(id);
  }
}
