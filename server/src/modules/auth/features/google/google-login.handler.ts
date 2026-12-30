import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AccountToken } from 'src/common/entities/account-token.entity';
import { User, UserRole } from 'src/common/entities/user.entity';
import { SessionsService } from 'src/modules/sessions/sessions.service';
import type { GoogleIdentity } from './google-identity';

export type GoogleLoginResult =
  | { status: 'user'; user: User }
  | { status: 'new' }
  /** Nalog postoji, ali se u njega ulazi samo lozinkom. */
  | { status: 'use_password' }
  | { status: 'deactivated' };

/** Nalazi nalog za Google korisnika i po potrebi ih povezuje. */
@Injectable()
export class GoogleLoginHandler {
  constructor(
    private readonly dataSource: DataSource,
    private readonly sessions: SessionsService,
  ) {}

  async execute(identity: GoogleIdentity): Promise<GoogleLoginResult> {
    const linked = await this.findUser(
      'user.google_id = :value',
      identity.googleId,
    );
    const user =
      linked ??
      (await this.findUser('LOWER(user.email) = :value', identity.email));
    if (!user) return { status: 'new' };

    if (user.role === UserRole.ADMIN) return { status: 'use_password' };
    if (!user.isActive) return { status: 'deactivated' };
    if (linked) return { status: 'user', user };

    // Nalog druge osobe sa istom adresom ne sme da se otvori bez lozinke.
    if (!identity.isEmailOwner || user.google_id) {
      return { status: 'use_password' };
    }
    await this.link(user, identity.googleId);
    return { status: 'user', user };
  }

  private findUser(condition: string, value: string): Promise<User | null> {
    return this.dataSource.manager
      .createQueryBuilder(User, 'user')
      .addSelect('user.google_id')
      .leftJoinAndSelect('user.individualProfile', 'individualProfile')
      .leftJoinAndSelect('user.businessProfile', 'businessProfile')
      .leftJoinAndSelect('user.provider', 'provider')
      .leftJoinAndSelect('user.salonPage', 'salonPage')
      .where(condition, { value })
      .getOne();
  }

  /**
   * Nepotvrđenu adresu je mogao da upiše bilo ko, pa čim se vlasnik prijavi
   * preko Google-a, stara lozinka, prijave i linkovi prestaju da važe.
   */
  private async link(user: User, googleId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      if (user.email_confirmed_at) {
        await manager.update(User, user.id, { google_id: googleId });
        return;
      }
      await manager.update(User, user.id, {
        google_id: googleId,
        email_confirmed_at: new Date(),
        password_hash: null,
      });
      await manager.delete(AccountToken, { user_id: user.id });
      await this.sessions.endAll(user.id, manager);
    });
  }
}
