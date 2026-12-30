import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { AccountTokenPurpose } from 'src/common/entities/account-token.entity';
import { User } from 'src/common/entities/user.entity';
import { AccountLinksService } from 'src/modules/account-links/account-links.service';
import { ConfirmEmailDto } from './confirm-email.dto';

@Injectable()
export class ConfirmEmailHandler {
  constructor(
    private readonly dataSource: DataSource,
    private readonly accountLinks: AccountLinksService,
  ) {}

  async execute({ token }: ConfirmEmailDto) {
    await this.dataSource.transaction(async (manager) => {
      const userId = await this.accountLinks.consume(
        [AccountTokenPurpose.EMAIL_CONFIRMATION],
        token,
        manager,
      );
      await manager.update(User, userId, { email_confirmed_at: new Date() });
    });
    return { message: 'Email adresa je potvrđena.' };
  }
}
