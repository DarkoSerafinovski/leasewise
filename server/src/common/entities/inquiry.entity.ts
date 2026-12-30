import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Asset } from './asset.entity';
import { FinancialProduct, ProductType } from './financial-product.entity';
import { Provider } from './provider.entity';
import { User } from './user.entity';

/** Deo podataka koje kupac šalje, tačno onako kako ih je video. */
export interface InquirySection {
  key: 'contact' | 'offer' | 'finances' | 'message';
  title: string;
  rows: { key: string; label: string; value: string }[];
}

export enum InquiryStatus {
  NEW = 'new',
  CONTACTED = 'contacted',
  OFFER_SENT = 'offer_sent',
  WON = 'won',
  REJECTED = 'rejected',
}

/** Posle ovih stanja kupac može ponovo da pošalje isti upit. */
export const CLOSED_STATUSES = [InquiryStatus.WON, InquiryStatus.REJECTED];

/**
 * Upit kupca jednoj kući, uz saglasnost za baš taj upit. `shared_data` je
 * snimak iz trenutka slanja: kasnija izmena profila ne stiže do kuće. Kada
 * kupac povuče upit, snimak se briše, a ostaje samo zapis da je upit postojao.
 */
@Index('IDX_inquiries_user_id', ['user_id'])
@Index('IDX_inquiries_provider_id', ['provider_id'])
@Index('IDX_inquiries_product_id', ['product_id'])
@Index('IDX_inquiries_asset_id', ['asset_id'])
@Index('UQ_inquiries_open', ['user_id', 'product_id', 'asset_id'], {
  unique: true,
  where: `"withdrawn_at" IS NULL AND "status" NOT IN ('won', 'rejected')`,
})
@Entity('inquiries')
export class Inquiry {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  user_id!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_inquiries_user_id',
  })
  user!: User;

  @Column('uuid')
  provider_id!: string;

  @ManyToOne(() => Provider)
  @JoinColumn({
    name: 'provider_id',
    foreignKeyConstraintName: 'FK_inquiries_provider_id',
  })
  provider!: Provider;

  @Column({ type: 'uuid', nullable: true })
  product_id!: string | null;

  @ManyToOne(() => FinancialProduct, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({
    name: 'product_id',
    foreignKeyConstraintName: 'FK_inquiries_product_id',
  })
  product!: FinancialProduct | null;

  @Column({ type: 'uuid', nullable: true })
  asset_id!: string | null;

  @ManyToOne(() => Asset, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({
    name: 'asset_id',
    foreignKeyConstraintName: 'FK_inquiries_asset_id',
  })
  asset!: Asset | null;

  @Column({ type: 'varchar', length: 200 })
  vehicle_name!: string;

  @Column({ type: 'varchar', length: 32 })
  product_type!: ProductType;

  /** Menja ga kuća, a kupac ga vidi. */
  @Column({ type: 'varchar', length: 16, default: InquiryStatus.NEW })
  status!: InquiryStatus;

  @Column({ type: 'timestamptz', nullable: true })
  status_changed_at!: Date | null;

  /** `null` posle povlačenja. */
  @Column({ type: 'jsonb', nullable: true })
  shared_data!: InquirySection[] | null;

  /** Tekst na koji je kupac pristao, kao dokaz saglasnosti. */
  @Column({ type: 'text' })
  consent_text!: string;

  /** Trenutak slanja i saglasnosti. */
  @CreateDateColumn({ type: 'timestamptz' })
  created_at!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  withdrawn_at!: Date | null;
}
