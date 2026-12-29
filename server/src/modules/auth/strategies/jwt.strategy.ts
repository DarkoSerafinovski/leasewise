import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ActiveUserData } from 'src/common/entities/user.entity';
import { UserSession } from 'src/common/entities/user-session.entity';
import type { SessionPayload } from 'src/modules/sessions/sessions.service';
import { Repository } from 'typeorm';
import { extractJwtFromCookie } from '../auth-cookie';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @InjectRepository(UserSession)
    private readonly sessionRepo: Repository<UserSession>,
  ) {
    super({
      // Session JWT is carried only in the httpOnly cookie set at login.
      jwtFromRequest: ExtractJwt.fromExtractors([extractJwtFromCookie]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  /**
   * Odjava, promena lozinke, deaktivacija i ukraden refresh token brišu prijavu,
   * pa JWT prestaje da važi odmah, a ne tek kada istekne.
   */
  async validate(payload: SessionPayload): Promise<ActiveUserData> {
    // Bez `sid` bi TypeORM preskočio uslov i našao bilo koju prijavu korisnika.
    const session = payload.sid
      ? await this.sessionRepo.findOne({
          select: {
            id: true,
            user: { id: true, isActive: true, password_changed_at: true },
          },
          where: { id: payload.sid, user_id: payload.sub },
          relations: { user: true },
        })
      : null;
    const user = session?.user;
    const changedAt = user?.password_changed_at;
    if (
      !user?.isActive ||
      (changedAt && payload.iat < Math.floor(changedAt.getTime() / 1000))
    ) {
      throw new UnauthorizedException(
        'Sesija je istekla. Prijavite se ponovo.',
      );
    }
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      sessionId: payload.sid,
    };
  }
}
