import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { clearSessionCookies } from '../../auth-cookie';
import { Public } from '../../decorators/public.decorator';
import { LOGIN_RATE_LIMIT } from '../login/login.controller';
import { ResetPasswordDto } from './reset-password.dto';
import { ResetPasswordHandler } from './reset-password.handler';

@Controller('auth')
export class ResetPasswordController {
  constructor(
    private readonly handler: ResetPasswordHandler,
    private readonly config: ConfigService,
  ) {}

  @Public()
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: LOGIN_RATE_LIMIT })
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.handler.execute(dto);
    clearSessionCookies(res, this.config);
    return result;
  }
}
