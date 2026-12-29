import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import {
  AccountToken,
  AccountTokenPurpose,
} from 'src/common/entities/account-token.entity';
import { User } from 'src/common/entities/user.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { AccountLinksService } from 'src/modules/account-links/account-links.service';
import { SessionsService } from 'src/modules/sessions/sessions.service';
import { ChangePasswordDto } from './change-password.dto';

/** Promena lozinke prijavljenog korisnika, uz trenutnu lozinku. */
@Injectable()
export class ChangePasswordHandler {
  constructor(
    private readonly dataSource: DataSource,
    private readonly accountLinks: AccountLinksService,
    private readonly sessions: SessionsService,
  ) {}

  async execute(
    userId: string,
    { currentPassword, newPassword }: ChangePasswordDto,
  ) {
    const user = await this.dataSource.manager.findOne(User, {
      // Heš se inače ne učitava (`select: false`).
      select: { id: true, email: true, password_hash: true },
      where: { id: userId },
    });
    if (!user) throw new EntityNotFoundException('Korisnik', userId);
    if (!user.password_hash) {
      throw new BusinessValidationException(
        'Nalog još nema lozinku. Postavite je preko linka na email.',
      );
    }
    // Nije 401: klijent bi pomislio da je sesija istekla i ponovio zahtev.
    if (!(await bcrypt.compare(currentPassword, user.password_hash))) {
      throw new BusinessValidationException('Trenutna lozinka nije tačna.');
    }
    if (currentPassword === newPassword) {
      throw new BusinessValidationException(
        'Nova lozinka mora da se razlikuje od trenutne.',
      );
    }

    const password_hash = await bcrypt.hash(
      newPassword,
      await bcrypt.genSalt(),
    );
    await this.dataSource.transaction(async (manager) => {
      await manager.update(User, userId, {
        password_hash,
        password_changed_at: new Date(),
      });
      // Ranije poslat link za novu lozinku više ne sme da važi.
      await manager.delete(AccountToken, {
        user_id: userId,
        purpose: AccountTokenPurpose.PASSWORD_RESET,
      });
      await this.sessions.endAll(userId, manager);
    });
    this.accountLinks.notifyPasswordChanged(user);
    return { message: 'Lozinka je promenjena. Prijavite se novom lozinkom.' };
  }
}
