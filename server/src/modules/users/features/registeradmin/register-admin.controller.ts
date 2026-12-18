import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { RegisterAdminHandler } from './register-admin.handler';
import { Public } from 'src/modules/auth/decorators/public.decorator';
import { CreateUserDto } from '../../dto/create-user.dto';

@Controller('users')
export class RegisterAdminController {
  constructor(private readonly registerAdminHandler: RegisterAdminHandler) {}

  @Public()
  @Post('register/admin')
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: CreateUserDto) {
    return this.registerAdminHandler.execute(dto);
  }
}
