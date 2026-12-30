import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import {
  IsNull,
  LessThan,
  MoreThan,
  Not,
  Repository,
  type FindOptionsWhere,
} from 'typeorm';
import { Financing } from 'src/common/entities/financing.entity';
import {
  Notification,
  NotificationType,
} from 'src/common/entities/notification.entity';
import type { RefinancingOffer } from 'src/common/finance/refinancing';
import { describeError } from 'src/common/logging/describe-error';
import { MailService } from 'src/common/mail/mail.service';
import { getFinancingStatus, type FinancingStatus } from '../../financing-view';
import { RefinancingOffersService } from '../../refinancing-offers.service';
import {
  describeRateChange,
  describeRefinancing,
  type Message,
} from './messages';

const DAY_MS = 24 * 60 * 60_000;
/** O refinansiranju istog duga javlja se najviše jednom u ovom roku. */
export const REPEAT_AFTER_MS = 90 * DAY_MS;
/** Neuspelo slanje se ponavlja, ali stara poruka više nije tačna. */
const EMAIL_WITHIN_MS = 3 * DAY_MS;
const MIN_RATE_CHANGE_PP = 0.1;

/**
 * Prolazi kroz sva praćena finansiranja i pravi obaveštenja. Svako se prvo
 * „zauzme“ jednim UPDATE upitom, pa ga dva servera ne mogu napraviti dvaput.
 */
@Injectable()
export class MonitorFinancingsHandler {
  private readonly logger = new Logger(MonitorFinancingsHandler.name);

  constructor(
    @InjectRepository(Financing)
    private readonly financingRepo: Repository<Financing>,
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
    private readonly offers: RefinancingOffersService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  async execute(now = new Date()): Promise<void> {
    const financings = await this.financingRepo.find({
      where: { user: { isActive: true } },
      relations: ['index_rate', 'user'],
    });
    if (financings.length > 0) {
      const offers = await this.offers.load();
      for (const financing of financings) {
        try {
          await this.check(financing, offers, now);
        } catch (error) {
          this.logger.error(
            `Finansiranje ${financing.id} nije provereno: ${describeError(error)}`,
          );
        }
      }
    }
    await this.sendEmails(now);
  }

  private async check(
    financing: Financing,
    offers: RefinancingOffer[],
    now: Date,
  ): Promise<void> {
    const status = getFinancingStatus(
      financing,
      financing.user.role,
      offers,
      now,
    );
    if (!status.current) return;
    await this.checkRate(financing, status);
    await this.checkRefinancing(financing, status, now);
  }

  private async checkRate(
    financing: Financing,
    { current, annualRatePct }: FinancingStatus,
  ): Promise<void> {
    const before = Number(financing.last_rate_pct);
    // Razlika decimalnih brojeva ume da bude 0,0999999.
    const change = Math.abs(annualRatePct - before) + 1e-9;
    if (!current || change < MIN_RATE_CHANGE_PP) return;
    await this.notify(
      financing,
      { last_rate_pct: financing.last_rate_pct },
      { last_rate_pct: annualRatePct },
      NotificationType.RATE_CHANGE,
      describeRateChange(financing.name, before, current),
    );
  }

  private async checkRefinancing(
    financing: Financing,
    { best }: FinancingStatus,
    now: Date,
  ): Promise<void> {
    if (!best?.isWorthwhile) return;
    const last = financing.refinancing_notified_at;
    const repeatBefore = new Date(now.getTime() - REPEAT_AFTER_MS);
    if (last && new Date(last) >= repeatBefore) return;
    await this.notify(
      financing,
      { refinancing_notified_at: last ? LessThan(repeatBefore) : IsNull() },
      { refinancing_notified_at: now },
      NotificationType.REFINANCING,
      describeRefinancing(financing.name, best),
    );
  }

  /** Obaveštenje i oznaka da je poslato čuvaju se zajedno, ili nijedno. */
  private async notify(
    financing: Financing,
    expected: FindOptionsWhere<Financing>,
    claimed: Partial<
      Pick<Financing, 'last_rate_pct' | 'refinancing_notified_at'>
    >,
    type: NotificationType,
    message: Message,
  ): Promise<void> {
    await this.financingRepo.manager.transaction(async (manager) => {
      const { affected } = await manager.update(
        Financing,
        { id: financing.id, ...expected },
        claimed,
      );
      if (!affected) return;
      await manager.insert(Notification, {
        user_id: financing.user_id,
        financing_id: financing.id,
        type,
        ...message,
      });
    });
  }

  /** Emailom ide samo refinansiranje, i to na potvrđenu adresu. */
  private async sendEmails(now: Date): Promise<void> {
    const waiting = await this.notificationRepo.find({
      where: {
        type: NotificationType.REFINANCING,
        emailed_at: IsNull(),
        // Ko je poruku već video na sajtu, ne treba mu i email.
        read_at: IsNull(),
        created_at: MoreThan(new Date(now.getTime() - EMAIL_WITHIN_MS)),
        financing: { email_alerts: true },
        user: { isActive: true, email_confirmed_at: Not(IsNull()) },
      },
      relations: ['user'],
    });
    const url = `${this.config.getOrThrow<string>('APP_URL')}/dashboard/finansiranje`;
    for (const { id, title, body, user } of waiting) {
      const { affected } = await this.notificationRepo.update(
        { id, emailed_at: IsNull() },
        { emailed_at: now },
      );
      if (!affected) continue;
      try {
        await this.mail.send(user.email, {
          subject: title,
          paragraphs: [
            body,
            'Ovu poruku dobijate jer na Leasewise pratite svoje finansiranje. Poruke možete da isključite na istoj strani.',
          ],
          action: { label: 'Pogledajte obračun', url },
        });
      } catch (error) {
        // Bez oznake se pokušava ponovo u sledećoj proveri.
        await this.notificationRepo.update({ id }, { emailed_at: null });
        this.logger.error(`Email nije poslat: ${describeError(error)}`);
      }
    }
  }
}
