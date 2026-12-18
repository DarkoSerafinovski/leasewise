import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { LoginHandler } from './login.handler';
import { LoginDto } from './login.dto';
import { Public } from '../../decorators/public.decorator';

@Controller('auth')
export class LoginController {
  constructor(private readonly loginHandler: LoginHandler) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    return this.loginHandler.execute(dto);
  }
}
