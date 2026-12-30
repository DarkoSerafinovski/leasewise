import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import type { Inquiry } from 'src/common/entities/inquiry.entity';
import {
  Notification,
  NotificationType,
} from 'src/common/entities/notification.entity';
import { User, UserRole } from 'src/common/entities/user.entity';
import { describeError } from 'src/common/logging/describe-error';
import { MailService } from 'src/common/mail/mail.service';
import { type EntityManager, IsNull, Repository } from 'typeorm';
import {
  describeForPartner,
  describeStatus,
  type InquiryEvent,
} from './inquiry-messages';

const PARTNER_TYPES: Record<InquiryEvent, NotificationType> = {
  new: NotificationType.INQUIRY_NEW,
  withdrawn: NotificationType.INQUIRY_WITHDRAWN,
};

@Injectable()
export class InquiryNotifier {
  private readonly logger = new Logger(InquiryNotifier.name);

  constructor(
    @InjectRepository(User) private readonly userRepo: Repository<User>,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  /** U istoj transakciji kao i upit, da nijedan ne ostane bez obaveštenja. */
  async notifyPartners(
    manager: EntityManager,
    inquiry: Inquiry,
    event: InquiryEvent,
  ): Promise<void> {
    const partners = await manager.findBy(User, this.partnersOf(inquiry));
    // Kupac može da povuče upit i kada kuća više nema uključen nalog.
    if (partners.length === 0) return;
    await manager.insert(
      Notification,
      partners.map(({ id }) => ({
        user_id: id,
        inquiry_id: inquiry.id,
        type: PARTNER_TYPES[event],
        ...describeForPartner(inquiry, event),
      })),
    );
  }

  /** Posle upisa i u pozadini: kupac ne čeka, a upit ostaje i bez emaila. */
  emailPartners(inquiry: Inquiry, event: InquiryEvent): void {
    void this.sendToPartners(inquiry, event).catch((error) =>
      this.logger.error(`Email o upitu nije poslat: ${describeError(error)}`),
    );
  }

  /** Novo stanje zamenjuje nepročitano staro, da ispravka ne zbuni kupca. */
  async notifyCustomer(
    manager: EntityManager,
    inquiry: Inquiry,
    providerName: string,
  ): Promise<void> {
    await manager.delete(Notification, {
      inquiry_id: inquiry.id,
      type: NotificationType.INQUIRY_STATUS,
      read_at: IsNull(),
    });
    const message = describeStatus(
      inquiry.status,
      providerName,
      inquiry.vehicle_name,
    );
    if (!message) return;
    await manager.insert(Notification, {
      user_id: inquiry.user_id,
      inquiry_id: inquiry.id,
      type: NotificationType.INQUIRY_STATUS,
      ...message,
    });
  }

  private partnersOf({ provider_id }: Inquiry) {
    return { role: UserRole.PARTNER, isActive: true, provider_id };
  }

  private async sendToPartners(
    inquiry: Inquiry,
    event: InquiryEvent,
  ): Promise<void> {
    const partners = await this.userRepo.findBy(this.partnersOf(inquiry));
    const { title, body } = describeForPartner(inquiry, event);
    const url = `${this.config.getOrThrow<string>('APP_URL')}/partner/upiti`;
    const results = await Promise.allSettled(
      partners.map(({ email }) =>
        this.mail.send(email, {
          subject: title,
          paragraphs: [body],
          action: { label: 'Otvorite upite', url },
        }),
      ),
    );
    for (const result of results) {
      if (result.status === 'rejected') {
        this.logger.error(
          `Email o upitu nije poslat: ${describeError(result.reason)}`,
        );
      }
    }
  }
}
