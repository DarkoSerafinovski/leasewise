import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { GoogleIdentity } from './google-identity';

/** Odvaja ovaj token od JWT-a sesije, jer su potpisani istim ključem. */
const AUDIENCE = 'google-signup';
export const SIGNUP_TTL_SECONDS = 30 * 60;

/** Potvrđen Google korisnik koji još nije uneo podatke za nalog. */
@Injectable()
export class GoogleSignupService {
  constructor(private readonly jwt: JwtService) {}

  createToken(identity: GoogleIdentity): string {
    return this.jwt.sign(
      { identity },
      { audience: AUDIENCE, expiresIn: SIGNUP_TTL_SECONDS },
    );
  }

  read(token: string | null): GoogleIdentity {
    try {
      const { identity } = this.jwt.verify<{ identity: GoogleIdentity }>(
        token ?? '',
        { audience: AUDIENCE },
      );
      return identity;
    } catch {
      throw new UnauthorizedException(
        'Prijava preko Google-a je istekla. Pokušajte ponovo.',
      );
    }
  }
}
