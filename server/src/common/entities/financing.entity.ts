import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { ProductType } from './financial-product.entity';
import { IndexRate } from './index-rate.entity';
import { User } from './user.entity';

/**
 * Kredit ili finansijski lizing koji korisnik već otplaćuje. Čuva se stanje na
 * dan unosa (`reference_date`), a kasnije stanje se računa iz njega.
 */
@Index('IDX_financings_user_id', ['user_id'])
@Index('IDX_financings_index_rate_id', ['index_rate_id'])
@Entity('financings')
export class Financing {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  user_id!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_financings_user_id',
  })
  user!: User;

  @Column({ type: 'varchar', length: 120 })
  name!: string;

  @Column({ type: 'varchar', length: 32 })
  product_type!: ProductType;

  @Column({ type: 'decimal', precision: 14, scale: 2 })
  remaining_debt!: number;

  @Column({ type: 'int' })
  months_left!: number;

  @Column({ type: 'decimal', precision: 6, scale: 3 })
  annual_rate_pct!: number;

  /** Samo kod promenljive kamate. */
  @Column({ type: 'uuid', nullable: true })
  index_rate_id!: string | null;

  @ManyToOne(() => IndexRate, { nullable: true })
  @JoinColumn({
    name: 'index_rate_id',
    foreignKeyConstraintName: 'FK_financings_index_rate_id',
  })
  index_rate!: IndexRate | null;

  /** Vrednost indeksa na dan unosa; razlika do sadašnje menja kamatu. */
  @Column({ type: 'decimal', precision: 6, scale: 3, nullable: true })
  index_value!: number | null;

  @Column({ type: 'timestamptz' })
  reference_date!: Date;

  @Column({ type: 'boolean', default: true })
  email_alerts!: boolean;

  /** Kamata o kojoj je korisnik poslednji put obavešten. */
  @Column({ type: 'decimal', precision: 6, scale: 3 })
  last_rate_pct!: number;

  /** Poslednja poruka o refinansiranju, da se ne ponavlja prečesto. */
  @Column({ type: 'timestamptz', nullable: true })
  refinancing_notified_at!: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at!: Date;
}
