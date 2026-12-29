import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { SessionsService } from 'src/modules/sessions/sessions.service';
import {
  clearSessionCookies,
  extractRefreshToken,
  setSessionCookies,
} from '../../auth-cookie';
import { Public } from '../../decorators/public.decorator';

/** Po IP adresi, pa mora da bude dovoljno i za celu kancelariju. */
export const REFRESH_RATE_LIMIT = { limit: 60, ttl: 60_000 };

@Controller('auth')
export class RefreshController {
  constructor(
    private readonly sessions: SessionsService,
    private readonly config: ConfigService,
  ) {}

  /** Public, jer se poziva kada je JWT već istekao. */
  @Public()
  @UseGuards(UserThrottlerGuard)
  @Throttle({ default: REFRESH_RATE_LIMIT })
  @Post('refresh')
  @HttpCode(HttpStatus.NO_CONTENT)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    try {
      const tokens = await this.sessions.refresh(extractRefreshToken(req));
      setSessionCookies(res, tokens, this.config);
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        clearSessionCookies(res, this.config);
      }
      throw error;
    }
  }
}
