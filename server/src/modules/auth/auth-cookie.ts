import type { ConfigService } from '@nestjs/config';
import type { CookieOptions, Request, Response } from 'express';
import type { SessionTokens } from '../sessions/sessions.service';

/** Name of the httpOnly access JWT cookie (client/proxy.ts checks presence). */
export const AUTH_COOKIE_NAME = 'token';

export const REFRESH_COOKIE_NAME = 'refresh_token';

const isProduction = (config: ConfigService) =>
  config.get<string>('NODE_ENV') === 'production';

const accessOptions = (config: ConfigService): CookieOptions => ({
  httpOnly: true,
  secure: isProduction(config),
  sameSite: 'lax',
  path: '/',
});

/** Refresh token se šalje samo auth rutama, i nikad sa drugog sajta. */
const refreshOptions = (config: ConfigService): CookieOptions => ({
  ...accessOptions(config),
  sameSite: 'strict',
  path: '/auth',
});

/**
 * Oba cookie-ja traju koliko i prijava. JWT u prvom ističe ranije, ali cookie
 * ostaje, da `proxy.ts` prijavljenog korisnika ne bi slao na prijavu.
 */
export function setSessionCookies(
  res: Response,
  { accessToken, refreshToken, expiresAt: expires }: SessionTokens,
  config: ConfigService,
): void {
  res.cookie(AUTH_COOKIE_NAME, accessToken, {
    ...accessOptions(config),
    expires,
  });
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...refreshOptions(config),
    expires,
  });
}

export function clearSessionCookies(
  res: Response,
  config: ConfigService,
): void {
  res.clearCookie(AUTH_COOKIE_NAME, accessOptions(config));
  res.clearCookie(REFRESH_COOKIE_NAME, refreshOptions(config));
}

/**
 * Kratkotrajni cookie prijave preko Google-a. `Lax`, jer se korisnik na
 * `/auth/google/callback` vraća sa drugog sajta.
 */
const googleOptions = (config: ConfigService): CookieOptions => ({
  ...accessOptions(config),
  path: '/auth/google',
});

export function setGoogleCookie(
  res: Response,
  name: string,
  value: string,
  ttlSeconds: number,
  config: ConfigService,
): void {
  res.cookie(name, value, {
    ...googleOptions(config),
    maxAge: ttlSeconds * 1000,
  });
}

export function clearGoogleCookie(
  res: Response,
  name: string,
  config: ConfigService,
): void {
  res.clearCookie(name, googleOptions(config));
}

/** Reads one cookie from the Cookie header (no cookie-parser needed). */
export function readCookie(req: Request, wanted: string): string | null {
  const header = req?.headers?.cookie;
  if (!header) {
    return null;
  }

  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator === -1) continue;

    const name = part.slice(0, separator).trim();
    if (name === wanted) {
      const value = part.slice(separator + 1).trim();
      try {
        return value ? decodeURIComponent(value) : null;
      } catch {
        return null;
      }
    }
  }

  return null;
}

export const extractJwtFromCookie = (req: Request) =>
  readCookie(req, AUTH_COOKIE_NAME);

export const extractRefreshToken = (req: Request) =>
  readCookie(req, REFRESH_COOKIE_NAME);
