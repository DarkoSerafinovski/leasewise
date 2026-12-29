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
import { CurrentUser } from '../../decorators/current-user.decorator';
import { LOGIN_RATE_LIMIT } from '../login/login.controller';
import { ChangePasswordDto } from './change-password.dto';
import { ChangePasswordHandler } from './change-password.handler';

@Controller('auth')
export class ChangePasswordController {
  constructor(
    private readonly handler: ChangePasswordHandler,
    private readonly config: ConfigService,
  ) {}

  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: LOGIN_RATE_LIMIT })
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @Body() dto: ChangePasswordDto,
    @CurrentUser('userId') userId: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.handler.execute(userId, dto);
    clearSessionCookies(res, this.config);
    return result;
  }
}
