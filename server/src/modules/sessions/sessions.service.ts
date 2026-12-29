import {
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource, EntityManager, LessThan, MoreThan } from 'typeorm';
import { User } from 'src/common/entities/user.entity';
import { UserSession } from 'src/common/entities/user-session.entity';
import {
  checkRefreshToken,
  createSecret,
  formatRefreshToken,
  getSessionExpiry,
  parseRefreshToken,
} from './refresh-token';

type SessionUser = Pick<User, 'id' | 'email' | 'role'>;

export interface SessionPayload {
  sub: string;
  email: string;
  role: string;
  /** Prijava kojoj JWT pripada: kada se ona obriše, prestaje da važi i JWT. */
  sid: string;
  /** Kada je JWT napravljen, u sekundama. */
  iat: number;
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  /** Do kada prijava važi ako se ne koristi. */
  expiresAt: Date;
}

/** Prijave korisnika: početak, obnavljanje uz zamenu tokena i kraj. */
@Injectable()
export class SessionsService {
  private readonly logger = new Logger(SessionsService.name);

  constructor(
    private readonly dataSource: DataSource,
    private readonly jwt: JwtService,
  ) {}

  async start(
    user: SessionUser,
    device: string | null,
  ): Promise<SessionTokens> {
    const { manager } = this.dataSource;
    const now = new Date();
    await manager.delete(UserSession, {
      user_id: user.id,
      expires_at: LessThan(now),
    });
    const { secret, hash } = createSecret();
    const session = await manager.save(
      manager.create(UserSession, {
        user_id: user.id,
        token_hash: hash,
        device,
        expires_at: getSessionExpiry(now, now),
      }),
    );
    return this.toTokens(session, secret, user);
  }

  /** Menja refresh token. Token iskorišćen dva puta završava celu prijavu. */
  async refresh(token: string | null): Promise<SessionTokens> {
    const parsed = parseRefreshToken(token);
    // Izuzetak ide posle transakcije, da ne poništi brisanje prijave.
    const tokens =
      parsed &&
      (await this.dataSource.transaction((manager) =>
        this.rotate(parsed, manager),
      ));
    if (!tokens) {
      throw new UnauthorizedException(
        'Sesija je istekla. Prijavite se ponovo.',
      );
    }
    return tokens;
  }

  /** Odjava jednog uređaja. Nevažeći token se zanemaruje. */
  async end(token: string | null): Promise<void> {
    const parsed = parseRefreshToken(token);
    if (!parsed) return;
    const { sessionId: id, hash } = parsed;
    await this.dataSource.manager.delete(UserSession, [
      { id, token_hash: hash },
      { id, previous_token_hash: hash },
    ]);
  }

  /** Prijave koje još važe, poslednja korišćena prva. */
  async findActive(userId: string): Promise<UserSession[]> {
    const sessions = await this.dataSource.manager.findBy(UserSession, {
      user_id: userId,
      expires_at: MoreThan(new Date()),
    });
    const lastUsed = (session: UserSession) =>
      (session.rotated_at ?? session.created_at).getTime();
    return sessions.sort((a, b) => lastUsed(b) - lastUsed(a));
  }

  async findOneOrFail(id: string): Promise<UserSession> {
    const session = await this.dataSource.manager.findOneBy(UserSession, {
      id,
    });
    if (!session) throw new NotFoundException('Taj uređaj je već odjavljen.');
    return session;
  }

  async endById(id: string): Promise<void> {
    await this.dataSource.manager.delete(UserSession, { id });
  }

  /** Odjava svih uređaja, u istoj transakciji sa izmenom koja je traži. */
  async endAll(userId: string, manager: EntityManager): Promise<void> {
    await manager.delete(UserSession, { user_id: userId });
  }

  private async rotate(
    { sessionId, hash }: { sessionId: string; hash: string },
    manager: EntityManager,
  ): Promise<SessionTokens | null> {
    // Zaključan red: dva zahteva sa istim tokenom idu jedan za drugim.
    const session = await manager.findOne(UserSession, {
      where: { id: sessionId },
      lock: { mode: 'pessimistic_write' },
    });
    if (!session) return null;

    const now = new Date();
    const state = checkRefreshToken(session, hash, now);
    const user =
      state === 'expired' || state === 'reused'
        ? null
        : await manager.findOneBy(User, { id: session.user_id });
    if (!user?.isActive) {
      if (state === 'reused') {
        this.logger.warn(
          `Stari refresh token je iskorišćen ponovo, prijava ${session.id} je završena.`,
        );
      }
      await manager.delete(UserSession, { id: session.id });
      return null;
    }

    const next = createSecret();
    if (state === 'current') {
      session.previous_token_hash = session.token_hash;
      session.rotated_at = now;
    }
    session.token_hash = next.hash;
    session.expires_at = getSessionExpiry(session.created_at, now);
    await manager.save(session);
    return this.toTokens(session, next.secret, user);
  }

  private toTokens(
    session: UserSession,
    secret: string,
    user: SessionUser,
  ): SessionTokens {
    const payload: Omit<SessionPayload, 'iat'> = {
      sub: user.id,
      email: user.email,
      role: user.role,
      sid: session.id,
    };
    return {
      accessToken: this.jwt.sign(payload),
      refreshToken: formatRefreshToken(session.id, secret),
      expiresAt: session.expires_at,
    };
  }
}
