import { createHash, randomBytes } from 'crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, MoreThan, Repository } from 'typeorm';
import {
  AccountToken,
  AccountTokenPurpose,
} from 'src/common/entities/account-token.entity';
import type { User } from 'src/common/entities/user.entity';
import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { describeError } from 'src/common/logging/describe-error';
import type { MailContent } from 'src/common/mail/mail-template';
import { MailService } from 'src/common/mail/mail.service';

/** Najviše jedna poruka iste vrste u minutu, da se tuđe sanduče ne zatrpa. */
const RESEND_AFTER_MS = 60_000;
const HOUR_MS = 60 * 60_000;

const LINKS: Record<
  AccountTokenPurpose,
  {
    path: string;
    validForMs: number;
    mail: Omit<MailContent, 'action'>;
    label: string;
  }
> = {
  [AccountTokenPurpose.PASSWORD_RESET]: {
    path: '/nova-lozinka',
    validForMs: HOUR_MS,
    label: 'Postavite novu lozinku',
    mail: {
      subject: 'Nova lozinka',
      paragraphs: [
        'Neko je zatražio novu lozinku za vaš nalog. Link važi jedan sat i može da se iskoristi jednom.',
        'Ako to niste bili vi, ne morate ništa da radite. Lozinka ostaje ista.',
      ],
    },
  },
  [AccountTokenPurpose.EMAIL_CONFIRMATION]: {
    path: '/potvrda-emaila',
    validForMs: 72 * HOUR_MS,
    label: 'Potvrdite email',
    mail: {
      subject: 'Potvrdite email adresu',
      paragraphs: [
        'Potvrdite da je ova adresa vaša. Na nju stiže link ako zaboravite lozinku. Link za potvrdu važi tri dana.',
        'Ako niste otvorili nalog, slobodno zanemarite ovu poruku.',
      ],
    },
  },
  [AccountTokenPurpose.PARTNER_INVITE]: {
    path: '/nova-lozinka',
    validForMs: 72 * HOUR_MS,
    label: 'Postavite lozinku',
    mail: {
      subject: 'Vaš partnerski nalog',
      paragraphs: [
        'Otvoren vam je partnerski nalog na Leasewise platformi. U njemu sami uređujete šta kupci vide o vama.',
        'Postavite lozinku i prijavite se ovom email adresom. Link važi tri dana i može da se iskoristi jednom.',
      ],
    },
  },
};

export const hashToken = (token: string) =>
  createHash('sha256').update(token).digest('hex');

type Recipient = Pick<User, 'id' | 'email'>;

/** Jednokratni linkovi iz emaila: slanje i korišćenje. */
@Injectable()
export class AccountLinksService {
  private readonly logger = new Logger(AccountLinksService.name);

  constructor(
    @InjectRepository(AccountToken)
    private readonly tokenRepo: Repository<AccountToken>,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  /** Nov link poništava prethodni. Vraća `false` ako je link upravo poslat. */
  async send(purpose: AccountTokenPurpose, user: Recipient): Promise<boolean> {
    const now = Date.now();
    const recent = await this.tokenRepo.existsBy({
      user_id: user.id,
      purpose,
      created_at: MoreThan(new Date(now - RESEND_AFTER_MS)),
    });
    if (recent) return false;

    const { path, validForMs, mail, label } = LINKS[purpose];
    const token = randomBytes(32).toString('base64url');
    await this.tokenRepo.delete({ user_id: user.id, purpose });
    const saved = await this.tokenRepo.save(
      this.tokenRepo.create({
        user_id: user.id,
        purpose,
        token_hash: hashToken(token),
        expires_at: new Date(now + validForMs),
      }),
    );

    // Token je posle `#`, pa ga pregledač ne šalje serveru ni drugim sajtovima.
    const url = `${this.config.getOrThrow<string>('APP_URL')}${path}#${token}`;
    try {
      await this.mail.send(user.email, { ...mail, action: { label, url } });
    } catch (error) {
      // Poruka nije otišla, pa korisnik sme odmah da pokuša ponovo.
      await this.tokenRepo.delete({ id: saved.id });
      throw error;
    }
    return true;
  }

  /** Slanje koje ne sme da obori ni uspori zahtev iz kog je pokrenuto. */
  sendInBackground(purpose: AccountTokenPurpose, user: Recipient): void {
    this.send(purpose, user).catch((error: unknown) =>
      this.logger.error(`Email nije poslat: ${describeError(error)}`),
    );
  }

  notifyPasswordChanged(user: Recipient): void {
    this.mail
      .send(user.email, {
        subject: 'Lozinka je promenjena',
        paragraphs: [
          'Lozinka za vaš nalog je upravo promenjena, a svi uređaji su odjavljeni.',
          'Ako to niste bili vi, odmah zatražite novu lozinku na strani za prijavu.',
        ],
      })
      .catch((error: unknown) =>
        this.logger.error(`Email nije poslat: ${describeError(error)}`),
      );
  }

  /**
   * Troši link i vraća ID korisnika. Brisanje i provera su jedan upit, pa isti
   * link ne mogu da iskoriste dva zahteva u isto vreme.
   */
  async consume(
    purposes: AccountTokenPurpose[],
    token: string,
    manager: EntityManager,
  ): Promise<string> {
    const { raw } = (await manager
      .createQueryBuilder()
      .delete()
      .from(AccountToken)
      .where('token_hash = :hash AND purpose IN (:...purposes)', {
        hash: hashToken(token),
        purposes,
      })
      .andWhere('expires_at > :now', { now: new Date() })
      .returning('user_id')
      .execute()) as { raw: { user_id: string }[] };
    if (raw.length === 0) {
      throw new BusinessValidationException(
        'Link je istekao ili je već iskorišćen. Zatražite nov.',
      );
    }
    return raw[0].user_id;
  }
}
