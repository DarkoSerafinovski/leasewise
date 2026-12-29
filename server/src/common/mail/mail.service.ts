import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import { join } from 'path';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';
import { renderMail, type MailContent } from './mail-template';

/** Lokalno sanduče: poruke kao HTML fajlovi, kada SMTP nije podešen. */
export const MAIL_OUTBOX_DIR = join('storage', 'outbox');

/**
 * Slanje emaila preko SMTP servera (`MAIL_URL`). Bez njega se poruke čuvaju u
 * `storage/outbox`; u produkciji je `MAIL_URL` obavezan (env.validation.ts).
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter | null;

  constructor(private readonly config: ConfigService) {
    const url = config.get<string>('MAIL_URL');
    this.transporter = url
      ? createTransport({ url, connectionTimeout: 10_000 })
      : null;
  }

  async send(to: string, content: MailContent): Promise<void> {
    const { html, text } = renderMail(content);
    if (this.transporter) {
      await this.transporter.sendMail({
        from: this.config.getOrThrow<string>('MAIL_FROM'),
        to,
        subject: content.subject,
        html,
        text,
      });
      return;
    }
    await mkdir(MAIL_OUTBOX_DIR, { recursive: true });
    const file = join(MAIL_OUTBOX_DIR, `${Date.now()}-${randomUUID()}.html`);
    await writeFile(file, html, 'utf8');
    // Bez adrese i linka: log nije mesto za njih.
    this.logger.log(`MAIL_URL nije podešen, poruka je sačuvana u ${file}`);
  }
}
