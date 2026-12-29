import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountTokenPurpose } from 'src/common/entities/account-token.entity';
import { User } from 'src/common/entities/user.entity';
import { DomainConflictException } from 'src/common/exceptions/domain-conflict.exception';
import { EntityNotFoundException } from 'src/common/exceptions/entity-not-found.exception';
import { AccountLinksService } from 'src/modules/account-links/account-links.service';

@Injectable()
export class ResendConfirmationHandler {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly accountLinks: AccountLinksService,
  ) {}

  async execute(userId: string) {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) throw new EntityNotFoundException('Korisnik', userId);
    if (user.email_confirmed_at) {
      throw new DomainConflictException('Email adresa je već potvrđena.');
    }
    const isSent = await this.accountLinks.send(
      AccountTokenPurpose.EMAIL_CONFIRMATION,
      user,
    );
    if (!isSent) {
      throw new DomainConflictException(
        'Link je upravo poslat. Proverite sanduče, pa pokušajte ponovo za minut.',
      );
    }
    return { message: `Poslali smo link na ${user.email}.` };
  }
}
