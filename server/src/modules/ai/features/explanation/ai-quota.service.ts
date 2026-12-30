import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { AiUsage } from 'src/common/entities/ai-usage.entity';
import { Repository } from 'typeorm';

const TIME_ZONE = 'Europe/Belgrade';

export interface AiQuota {
  limit: number;
  remaining: number;
  /** Prvi dan sledećeg meseca, kada broj kreće iz početka. */
  renewsOn: string;
}

/** Prvi dan ovog i sledećeg meseca, npr. `2026-12-01` i `2027-01-01`. */
export function getMonths(now = new Date()) {
  // `en-CA` daje datum kao 2026-12-30.
  const today = now.toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
  const [year, month] = today.split('-').map(Number);
  const next = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
  return { current: `${today.slice(0, 7)}-01`, next };
}

/**
 * Mesečni broj AI objašnjenja po korisniku, da jedan korisnik ne potroši
 * zajednički limit Groq-a. Broje se samo tekstovi koje je korisnik i dobio.
 */
@Injectable()
export class AiQuotaService {
  private readonly limit: number;

  constructor(
    @InjectRepository(AiUsage)
    private readonly usageRepo: Repository<AiUsage>,
    config: ConfigService,
  ) {
    this.limit = config.getOrThrow<number>('AI_EXPLANATIONS_PER_MONTH');
  }

  async find(userId: string): Promise<AiQuota> {
    const { current, next } = getMonths();
    const usage = await this.usageRepo.findOneBy({
      user_id: userId,
      month: current,
    });
    return {
      limit: this.limit,
      remaining: Math.max(0, this.limit - (usage?.count ?? 0)),
      renewsOn: next,
    };
  }

  /**
   * Zauzima jedno objašnjenje pre poziva LLM-a, jednim upitom, da istovremeni
   * zahtevi ne pređu limit. Vraća mesec za `release`, ili `null` kada je broj
   * potrošen.
   */
  async reserve(userId: string): Promise<string | null> {
    if (this.limit === 0) return null;
    const { current } = getMonths();
    const rows = await this.usageRepo.query<{ count: number }[]>(
      `INSERT INTO ai_usage (user_id, month, count) VALUES ($1, $2, 1)
       ON CONFLICT (user_id, month)
       DO UPDATE SET count = ai_usage.count + 1 WHERE ai_usage.count < $3
       RETURNING count`,
      [userId, current, this.limit],
    );
    return rows.length > 0 ? current : null;
  }

  /** Vraća zauzeto objašnjenje kada tekst nije napisan. */
  async release(userId: string, month: string): Promise<void> {
    await this.usageRepo.decrement({ user_id: userId, month }, 'count', 1);
  }
}
