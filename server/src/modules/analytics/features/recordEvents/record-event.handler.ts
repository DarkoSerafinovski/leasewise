import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import {
  OFFER_VIEW,
  type PageEvent,
} from 'src/common/entities/daily-count.entity';
import { DataSource } from 'typeorm';
import { TIME_ZONE } from '../../period';

const TODAY = `(now() AT TIME ZONE '${TIME_ZONE}')::date`;

/**
 * Povećava dnevni zbir i ne zna ko je zahtev poslao. Nepoznata ili neobjavljena
 * strana i ponuda se ne broje, bez greške za kupca.
 */
@Injectable()
export class RecordEventHandler {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async recordPage(slug: string, event: PageEvent): Promise<void> {
    await this.db.query(
      `INSERT INTO daily_counts (day, event, page_id)
       SELECT ${TODAY}, $2, id FROM partner_pages
       WHERE slug = $1 AND is_published
       ON CONFLICT (page_id, event, day)
       DO UPDATE SET count = daily_counts.count + 1`,
      [slug, event],
    );
  }

  async recordOffer(productId: string): Promise<void> {
    await this.db.query(
      `INSERT INTO daily_counts (day, event, product_id)
       SELECT ${TODAY}, $2, id FROM financial_products
       WHERE id = $1 AND is_active AND product_type <> 'MORTGAGE'
       ON CONFLICT (product_id, event, day)
       DO UPDATE SET count = daily_counts.count + 1`,
      [productId, OFFER_VIEW],
    );
  }
}
