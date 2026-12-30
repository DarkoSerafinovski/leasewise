import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { DataSource, In } from 'typeorm';
import {
  AccountToken,
  PASSWORD_PURPOSES,
} from 'src/common/entities/account-token.entity';
import { User } from 'src/common/entities/user.entity';
import { AccountLinksService } from 'src/modules/account-links/account-links.service';
import { SessionsService } from 'src/modules/sessions/sessions.service';
import { ResetPasswordDto } from './reset-password.dto';

@Injectable()
export class ResetPasswordHandler {
  constructor(
    private readonly dataSource: DataSource,
    private readonly accountLinks: AccountLinksService,
    private readonly sessions: SessionsService,
  ) {}

  async execute({ token, password }: ResetPasswordDto) {
    const user = await this.dataSource.transaction(async (manager) => {
      const userId = await this.accountLinks.consume(
        PASSWORD_PURPOSES,
        token,
        manager,
      );
      const found = await manager.findOneByOrFail(User, { id: userId });
      const now = new Date();
      await manager.update(User, userId, {
        password_hash: await bcrypt.hash(password, await bcrypt.genSalt()),
        password_changed_at: now,
        // Link je stigao na tu adresu, pa je time i potvrđena.
        email_confirmed_at: found.email_confirmed_at ?? now,
      });
      // Ni pozivnica ni drugi link više ne smeju da važe.
      await manager.delete(AccountToken, {
        user_id: userId,
        purpose: In(PASSWORD_PURPOSES),
      });
      await this.sessions.endAll(userId, manager);
      return found;
    });
    this.accountLinks.notifyPasswordChanged(user);
    return { message: 'Lozinka je promenjena. Prijavite se novom lozinkom.' };
  }
}
