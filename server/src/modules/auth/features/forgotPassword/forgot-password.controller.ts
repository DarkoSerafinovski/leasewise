import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { Public } from '../../decorators/public.decorator';
import { LOGIN_RATE_LIMIT } from '../login/login.controller';
import { ForgotPasswordDto } from './forgot-password.dto';
import { ForgotPasswordHandler } from './forgot-password.handler';

@Controller('auth')
export class ForgotPasswordController {
  constructor(private readonly handler: ForgotPasswordHandler) {}

  @Public()
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: LOGIN_RATE_LIMIT })
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.handler.execute(dto);
  }
}
