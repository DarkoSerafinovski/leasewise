import { Injectable } from '@nestjs/common';
import { AccountTokenPurpose } from 'src/common/entities/account-token.entity';
import { AccountLinksService } from 'src/modules/account-links/account-links.service';
import { FindOneByEmailHandler } from 'src/modules/users/features/findOneByEmail/find-one-by-email.handler';
import { ForgotPasswordDto } from './forgot-password.dto';

@Injectable()
export class ForgotPasswordHandler {
  constructor(
    private readonly findOneByEmailHandler: FindOneByEmailHandler,
    private readonly accountLinks: AccountLinksService,
  ) {}

  /**
   * Odgovor je uvek isti i ne čeka slanje, da niko ne bi mogao da proverava
   * koje adrese imaju nalog.
   */
  async execute({ email }: ForgotPasswordDto) {
    const user = await this.findOneByEmailHandler.execute(email);
    if (user?.isActive) {
      this.accountLinks.sendInBackground(
        AccountTokenPurpose.PASSWORD_RESET,
        user,
      );
    }
    return {
      message: 'Ako postoji nalog sa tom adresom, poslali smo link.',
    };
  }
}
