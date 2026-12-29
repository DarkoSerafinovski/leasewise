import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { UserRole } from 'src/common/entities/user.entity';
import { describeError } from 'src/common/logging/describe-error';
import { UserThrottlerGuard } from 'src/common/throttling/user-throttler.guard';
import { getDeviceName } from 'src/modules/sessions/device-name';
import { SessionsService } from 'src/modules/sessions/sessions.service';
import { CreateBusinessProfileDto } from 'src/modules/users/features/registerBusiness/register-business.dto';
import { RegisterBusinessHandler } from 'src/modules/users/features/registerBusiness/register-business.handler';
import { CreateIndividualProfileDto } from 'src/modules/users/features/registerIndividual/register-individual.dto';
import { RegisterIndividualHandler } from 'src/modules/users/features/registerIndividual/register-individual.handler';
import { NewGoogleUser } from 'src/modules/users/new-user';
import {
  clearGoogleCookie,
  readCookie,
  setGoogleCookie,
  setSessionCookies,
} from '../../auth-cookie';
import { Public } from '../../decorators/public.decorator';
import { toSessionUser } from '../../session-user';
import { GoogleClient, type LoginAttempt } from './google-client';
import type { GoogleIdentity } from './google-identity';
import { GoogleLoginHandler } from './google-login.handler';
import {
  GoogleSignupService,
  SIGNUP_TTL_SECONDS,
} from './google-signup.service';

const LOGIN_COOKIE = 'google_login';
const SIGNUP_COOKIE = 'google_signup';
const LOGIN_TTL_SECONDS = 10 * 60;
const MAX_RETURN_PATH = 500;

/** Šta prijava na klijentu prikazuje (`client/app/(public)/login`). */
type LoginError = 'google' | 'lozinka' | 'deaktiviran';

@Public()
@UseGuards(UserThrottlerGuard)
@Throttle({ default: { limit: 20, ttl: 60_000 } })
@Controller('auth/google')
export class GoogleController {
  private readonly logger = new Logger(GoogleController.name);

  constructor(
    private readonly google: GoogleClient,
    private readonly loginHandler: GoogleLoginHandler,
    private readonly signup: GoogleSignupService,
    private readonly registerIndividual: RegisterIndividualHandler,
    private readonly registerBusiness: RegisterBusinessHandler,
    private readonly sessions: SessionsService,
    private readonly config: ConfigService,
  ) {}

  /** Vodi na Google-ovu stranu za prijavu. */
  @Get()
  start(@Query('callbackUrl') target: unknown, @Res() res: Response): void {
    const returnPath =
      typeof target === 'string' &&
      target.startsWith('/') &&
      target.length <= MAX_RETURN_PATH
        ? target
        : null;
    if (!this.google.isConfigured) {
      return this.redirectToApp(res, '/login', returnPath, 'google');
    }
    const { url, attempt } = this.google.begin(returnPath);
    setGoogleCookie(
      res,
      LOGIN_COOKIE,
      JSON.stringify(attempt),
      LOGIN_TTL_SECONDS,
      this.config,
    );
    res.redirect(url);
  }

  /** Google vraća korisnika ovde, pa je svaki odgovor preusmeravanje. */
  @Get('callback')
  async callback(
    @Query('code') code: unknown,
    @Query('state') state: unknown,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const attempt = this.readAttempt(req);
    clearGoogleCookie(res, LOGIN_COOKIE, this.config);
    const returnPath = attempt?.returnPath ?? null;
    // Bez `state` iz istog pregledača neko bi mogao da podmetne svoju prijavu.
    if (!attempt || state !== attempt.state || typeof code !== 'string') {
      return this.redirectToApp(res, '/login', returnPath, 'google');
    }

    try {
      const identity = await this.google.getIdentity(code, attempt.verifier);
      const result = await this.loginHandler.execute(identity);
      switch (result.status) {
        case 'user':
          setSessionCookies(
            res,
            await this.sessions.start(result.user, this.getDevice(req)),
            this.config,
          );
          return this.redirectToApp(res, '/login/google', returnPath);
        case 'new':
          setGoogleCookie(
            res,
            SIGNUP_COOKIE,
            this.signup.createToken(identity),
            SIGNUP_TTL_SECONDS,
            this.config,
          );
          return this.redirectToApp(res, '/register/google', returnPath);
        case 'use_password':
          return this.redirectToApp(res, '/login', returnPath, 'lozinka');
        case 'deactivated':
          return this.redirectToApp(res, '/login', returnPath, 'deaktiviran');
      }
    } catch (error) {
      this.logger.error(`Google prijava nije uspela: ${describeError(error)}`);
      return this.redirectToApp(res, '/login', returnPath, 'google');
    }
  }

  /** Podaci sa Google-a kojima se popunjava forma za nov nalog. */
  @Get('signup')
  getSignup(@Req() req: Request) {
    const { email, firstName, lastName } = this.readSignup(req);
    return { email, firstName, lastName };
  }

  @Post('signup/individual')
  @HttpCode(HttpStatus.CREATED)
  async signupIndividual(
    @Body() profile: CreateIndividualProfileDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.registerIndividual.execute(
      this.toNewUser(req, UserRole.INDIVIDUAL),
      profile,
    );
    await this.startSession(user, req, res);
    return {
      user: toSessionUser({ ...user, individualProfile: user.profile }),
    };
  }

  @Post('signup/business')
  @HttpCode(HttpStatus.CREATED)
  async signupBusiness(
    @Body() profile: CreateBusinessProfileDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.registerBusiness.execute(
      this.toNewUser(req, UserRole.BUSINESS),
      profile,
    );
    await this.startSession(user, req, res);
    return { user: toSessionUser({ ...user, businessProfile: user.profile }) };
  }

  private toNewUser(req: Request, role: UserRole): NewGoogleUser {
    const { email, googleId, isEmailOwner } = this.readSignup(req);
    return new NewGoogleUser(
      email,
      role,
      googleId,
      isEmailOwner ? new Date() : null,
    );
  }

  private async startSession(
    user: { id: string; email: string; role: UserRole },
    req: Request,
    res: Response,
  ): Promise<void> {
    const tokens = await this.sessions.start(user, this.getDevice(req));
    setSessionCookies(res, tokens, this.config);
    clearGoogleCookie(res, SIGNUP_COOKIE, this.config);
  }

  private readSignup(req: Request): GoogleIdentity {
    return this.signup.read(readCookie(req, SIGNUP_COOKIE));
  }

  private readAttempt(req: Request): LoginAttempt | null {
    try {
      return JSON.parse(
        readCookie(req, LOGIN_COOKIE) ?? 'null',
      ) as LoginAttempt | null;
    } catch {
      return null;
    }
  }

  private getDevice(req: Request): string | null {
    return getDeviceName(req.headers['user-agent']);
  }

  /** Povratnu putanju proverava klijent (`lib/return-path.ts`). */
  private redirectToApp(
    res: Response,
    path: '/login' | '/login/google' | '/register/google',
    returnPath: string | null,
    error?: LoginError,
  ): void {
    const query = new URLSearchParams();
    if (error) query.set('greska', error);
    if (returnPath) query.set('callbackUrl', returnPath);
    const suffix = query.size > 0 ? `?${query.toString()}` : '';
    res.redirect(
      `${this.config.getOrThrow<string>('APP_URL')}${path}${suffix}`,
    );
  }
}
