import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { SessionsService } from 'src/modules/sessions/sessions.service';
import { Public } from '../../decorators/public.decorator';
import { clearSessionCookies, extractRefreshToken } from '../../auth-cookie';

@Controller('auth')
export class LogoutController {
  constructor(
    private readonly sessions: SessionsService,
    private readonly configService: ConfigService,
  ) {}

  /** Public so an expired session can still clear its cookies. */
  @Public()
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    clearSessionCookies(res, this.configService);
    await this.sessions.end(extractRefreshToken(req));
  }
}
