import { createHash, randomBytes } from 'crypto';
import type { UserSession } from 'src/common/entities/user-session.entity';

const DAY_MS = 24 * 60 * 60_000;

/** Trajanje JWT-a. Posle toga klijent traži nov preko refresh tokena. */
export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
/** Prijava ističe posle ovoliko vremena bez korišćenja... */
export const SESSION_IDLE_MS = 7 * DAY_MS;
/** ...a najkasnije ovoliko posle prijave, i kada se koristi svaki dan. */
export const SESSION_MAX_MS = 30 * DAY_MS;
/**
 * Koliko još važi token koji je upravo zamenjen. Odgovor sa novim tokenom može
 * da se izgubi (osvežena strana, prekid veze), a to nije krađa.
 */
export const REUSE_GRACE_MS = 30_000;

const TOKEN_PATTERN = /^([0-9a-f-]{36})\.([\w-]{43})$/;

const hashSecret = (secret: string) =>
  createHash('sha256').update(secret).digest('hex');

export const createSecret = () => {
  const secret = randomBytes(32).toString('base64url');
  return { secret, hash: hashSecret(secret) };
};

/** Token je `<id prijave>.<tajni deo>`, pa se i star token vezuje za prijavu. */
export const formatRefreshToken = (sessionId: string, secret: string) =>
  `${sessionId}.${secret}`;

export function parseRefreshToken(
  token: string | null,
): { sessionId: string; hash: string } | null {
  const match = token?.match(TOKEN_PATTERN);
  return match ? { sessionId: match[1], hash: hashSecret(match[2]) } : null;
}

export const getSessionExpiry = (createdAt: Date, now: Date) =>
  new Date(
    Math.min(
      now.getTime() + SESSION_IDLE_MS,
      createdAt.getTime() + SESSION_MAX_MS,
    ),
  );

/**
 * `current`: važeći token. `just_replaced`: zamenjen malopre, pa je dozvoljen.
 * `reused`: stari token se pojavio ponovo, pa ga možda ima još neko.
 */
export type RefreshTokenState =
  | 'current'
  | 'just_replaced'
  | 'expired'
  | 'reused';

export function checkRefreshToken(
  session: Pick<
    UserSession,
    'token_hash' | 'previous_token_hash' | 'rotated_at' | 'expires_at'
  >,
  hash: string,
  now: Date,
): RefreshTokenState {
  if (session.expires_at <= now) return 'expired';
  if (session.token_hash === hash) return 'current';
  if (
    session.previous_token_hash === hash &&
    session.rotated_at &&
    now.getTime() - session.rotated_at.getTime() <= REUSE_GRACE_MS
  ) {
    return 'just_replaced';
  }
  return 'reused';
}
