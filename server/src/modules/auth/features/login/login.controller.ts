import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { getDeviceName } from 'src/modules/sessions/device-name';
import { LoginHandler } from './login.handler';
import { LoginDto } from './login.dto';
import { Public } from '../../decorators/public.decorator';
import { extractRefreshToken, setSessionCookies } from '../../auth-cookie';

/** Max login attempts per IP within the window below. */
export const LOGIN_RATE_LIMIT = { limit: 5, ttl: 60_000 };

@Controller('auth')
export class LoginController {
  constructor(
    private readonly loginHandler: LoginHandler,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: LOGIN_RATE_LIMIT })
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { tokens, user } = await this.loginHandler.execute(dto, {
      replacedToken: extractRefreshToken(req),
      device: getDeviceName(req.headers['user-agent']),
    });
    setSessionCookies(res, tokens, this.configService);

    // Tokens live only in httpOnly cookies; never return them to JS.
    return { user };
  }
}
