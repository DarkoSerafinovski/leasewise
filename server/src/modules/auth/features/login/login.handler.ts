import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { toSessionUser } from '../../session-user';
import { LoginDto } from './login.dto';
import { SessionsService } from 'src/modules/sessions/sessions.service';
import { FindOneByEmailHandler } from 'src/modules/users/features/findOneByEmail/find-one-by-email.handler';

@Injectable()
export class LoginHandler {
  constructor(
    private readonly findOneByEmailHandler: FindOneByEmailHandler,
    private readonly sessions: SessionsService,
  ) {}

  /** `replacedToken`: prijava koju ovaj pregledač već ima, pa je nova menja. */
  async execute(
    dto: LoginDto,
    {
      replacedToken,
      device,
    }: { replacedToken: string | null; device: string | null },
  ) {
    const { email, password } = dto;
    const user = await this.findOneByEmailHandler.execute(email);

    // Nalog otvoren preko Google-a možda nema lozinku.
    if (
      !user?.password_hash ||
      !(await bcrypt.compare(password, user.password_hash))
    ) {
      throw new UnauthorizedException('Pogrešan email ili lozinka.');
    }

    if (!user.isActive) {
      throw new ForbiddenException(
        'Vaš nalog je deaktiviran. Obratite se administratoru.',
      );
    }

    await this.sessions.end(replacedToken);
    return {
      tokens: await this.sessions.start(user, device),
      user: toSessionUser(user),
    };
  }
}
