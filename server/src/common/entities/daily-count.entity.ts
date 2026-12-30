import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { FinancialProduct } from './financial-product.entity';
import { PartnerPage } from './partner-page.entity';

/** Šta se broji na strani partnera (`/p/<slug>`). */
export const PAGE_EVENTS = ['view', 'calculation', 'contact'] as const;
export type PageEvent = (typeof PAGE_EVENTS)[number];

/** Kupac je otvorio ponudu za izabrano vozilo. */
export const OFFER_VIEW = 'offer_view';

/**
 * Koliko puta se nešto dogodilo jednog dana (po beogradskom vremenu). Čuva se
 * samo zbir: nema korisnika, IP adrese, uređaja ni tačnog vremena.
 */
@Check(
  'CHK_daily_counts_target',
  '("page_id" IS NULL) <> ("product_id" IS NULL)',
)
@Index('UQ_daily_counts_page', ['page_id', 'event', 'day'], { unique: true })
@Index('UQ_daily_counts_product', ['product_id', 'event', 'day'], {
  unique: true,
})
@Entity('daily_counts')
export class DailyCount {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'date' })
  day!: string;

  @Column({ type: 'varchar', length: 16 })
  event!: PageEvent | typeof OFFER_VIEW;

  @Column({ type: 'uuid', nullable: true })
  page_id!: string | null;

  @ManyToOne(() => PartnerPage, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'page_id',
    foreignKeyConstraintName: 'FK_daily_counts_page_id',
  })
  page?: PartnerPage | null;

  @Column({ type: 'uuid', nullable: true })
  product_id!: string | null;

  @ManyToOne(() => FinancialProduct, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'product_id',
    foreignKeyConstraintName: 'FK_daily_counts_product_id',
  })
  product?: FinancialProduct | null;

  @Column({ type: 'int', default: 1 })
  count!: number;
}
