import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import {
  OFFER_VIEW,
  type PageEvent,
} from 'src/common/entities/daily-count.entity';
import type { ProductType } from 'src/common/entities/financial-product.entity';
import type { BodyType } from 'src/common/entities/vehicles.entity';
import { DataSource } from 'typeorm';
import { TIME_ZONE, type DayCount, type DayRange } from './period';

/** Šta kupci traže prikazuje se tek kada ne može da otkrije pojedinca. */
export const MIN_CUSTOMERS = 5;

export interface ProductCounts {
  id: string;
  providerId: string;
  productType: ProductType;
  isActive: boolean;
  views: number;
  simulations: number;
  inquiries: number;
  won: number;
}

export interface Demand {
  price: number;
  downPaymentPct: number;
  months: number;
}

const SIMULATION_DAY = `(s."createdAt" AT TIME ZONE 'UTC' AT TIME ZONE '${TIME_ZONE}')::date`;
const INQUIRY_DAY = `(i.created_at AT TIME ZONE '${TIME_ZONE}')::date`;

/** Samo zbirovi: nijedan upit ne vraća korisnika ni pojedinačnu simulaciju. */
@Injectable()
export class AnalyticsQueries {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  /** Prvi dan od kog se posete broje. */
  async visitsSince(): Promise<string | null> {
    const [{ day }] = await this.query<{ day: string | null }>(
      `SELECT MIN(day)::text AS day FROM daily_counts`,
    );
    return day;
  }

  pageEvents({ from, to }: DayRange, pageId?: string) {
    return this.query<{ pageId: string; event: PageEvent; count: number }>(
      `SELECT page_id AS "pageId", event, SUM(count)::int AS count
       FROM daily_counts
       WHERE page_id IS NOT NULL AND day BETWEEN $1 AND $2
         AND ($3::uuid IS NULL OR page_id = $3)
       GROUP BY page_id, event`,
      [from, to, pageId ?? null],
    );
  }

  pageViewsByDay({ from, to }: DayRange, pageId: string) {
    return this.query<DayCount>(
      `SELECT day::text AS day, count FROM daily_counts
       WHERE page_id = $3 AND event = 'view' AND day BETWEEN $1 AND $2`,
      [from, to, pageId],
    );
  }

  /** Ponude za vozila; `won` su dogovoreni među upitima iz istog perioda. */
  products({ from, to }: DayRange, providerId?: string) {
    return this.query<ProductCounts>(
      `WITH views AS (
         SELECT product_id, SUM(count)::int AS total FROM daily_counts
         WHERE event = $4 AND day BETWEEN $1 AND $2 GROUP BY product_id
       ), simulations AS (
         SELECT s.financial_product_id AS product_id, COUNT(*)::int AS total
         FROM simulations s
         WHERE ${SIMULATION_DAY} BETWEEN $1 AND $2 GROUP BY 1
       ), inquiries AS (
         SELECT i.product_id, COUNT(*)::int AS total,
           (COUNT(*) FILTER (WHERE i.status = 'won' AND i.withdrawn_at IS NULL))::int AS won
         FROM inquiries i
         WHERE ${INQUIRY_DAY} BETWEEN $1 AND $2 GROUP BY 1
       )
       SELECT p.id, p.provider_id AS "providerId",
         p.product_type AS "productType", p.is_active AS "isActive",
         COALESCE(v.total, 0) AS views,
         COALESCE(s.total, 0) AS simulations,
         COALESCE(i.total, 0) AS inquiries,
         COALESCE(i.won, 0) AS won
       FROM financial_products p
       LEFT JOIN views v ON v.product_id = p.id
       LEFT JOIN simulations s ON s.product_id = p.id
       LEFT JOIN inquiries i ON i.product_id = p.id
       WHERE p.product_type <> 'MORTGAGE'
         AND ($3::uuid IS NULL OR p.provider_id = $3)`,
      [from, to, providerId ?? null, OFFER_VIEW],
    );
  }

  /** Srednje vrednosti (medijane) iz simulacija; `null` ispod praga. */
  async demand(
    { from, to }: DayRange,
    providerId?: string,
  ): Promise<Demand | null> {
    const [row] = await this.query<Demand>(
      `SELECT
         PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY r."assetPrice")::float AS price,
         PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY s.down_payment_pct)::float AS "downPaymentPct",
         PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY s."loanTermMonths")::float AS months
       FROM simulations s
       JOIN simulation_results r ON r."simulationId" = s.id
       JOIN financial_products p ON p.id = s.financial_product_id
       WHERE p.product_type <> 'MORTGAGE'
         AND ${SIMULATION_DAY} BETWEEN $1 AND $2
         AND ($3::uuid IS NULL OR p.provider_id = $3)
       HAVING COUNT(DISTINCT s.user_id) >= $4`,
      [from, to, providerId ?? null, MIN_CUSTOMERS],
    );
    return row ?? null;
  }

  simulationsByDay({ from, to }: DayRange) {
    return this.query<DayCount & { selfFunding: number }>(
      `SELECT ${SIMULATION_DAY}::text AS day, COUNT(*)::int AS count,
         (COUNT(*) FILTER (WHERE s."simulationType" = 'self_funding'))::int AS "selfFunding"
       FROM simulations s
       JOIN financial_products p ON p.id = s.financial_product_id
       WHERE p.product_type <> 'MORTGAGE'
         AND ${SIMULATION_DAY} BETWEEN $1 AND $2
       GROUP BY 1`,
      [from, to],
    );
  }

  topVehicles({ from, to }: DayRange, limit: number) {
    return this.query<{
      id: string;
      name: string;
      bodyType: BodyType;
      simulations: number;
    }>(
      `SELECT a.id, a.name, v.body_type AS "bodyType",
         COUNT(*)::int AS simulations
       FROM simulations s
         JOIN assets a ON a.id = s.asset_id
         JOIN vehicles v ON v.asset_id = a.id
       WHERE a.asset_type = 'vehicle'
         AND ${SIMULATION_DAY} BETWEEN $1 AND $2
       GROUP BY a.id, a.name, v.body_type
       ORDER BY simulations DESC, a.name LIMIT $3`,
      [from, to, limit],
    );
  }

  async newCustomers({ from, to }: DayRange): Promise<number> {
    const [{ count }] = await this.query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM users
       WHERE role IN ('individual', 'business')
         AND (created_at AT TIME ZONE 'UTC' AT TIME ZONE '${TIME_ZONE}')::date
           BETWEEN $1 AND $2`,
      [from, to],
    );
    return count;
  }

  /** Novi upiti bez odgovora duže od dva dana, bez obzira na period. */
  async waitingInquiries(providerId: string): Promise<number> {
    const [{ count }] = await this.query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM inquiries
       WHERE provider_id = $1 AND status = 'new' AND withdrawn_at IS NULL
         AND created_at < now() - interval '2 days'`,
      [providerId],
    );
    return count;
  }

  private query<T>(sql: string, parameters: unknown[] = []): Promise<T[]> {
    return this.db.query(sql, parameters);
  }
}
