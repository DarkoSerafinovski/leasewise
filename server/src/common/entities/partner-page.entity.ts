import { Check, Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Provider } from './provider.entity';

/**
 * Javna strana (`/p/<slug>`) jedne kuće ili jednog auto-salona.
 * Kuća ima `provider_id` i prikazuje samo svoje ponude, a salon ima
 * `salon_name` i sam bira kuće (`offered_provider_ids`).
 */
@Check(
  'CHK_partner_pages_owner',
  '("provider_id" IS NULL) <> ("salon_name" IS NULL)',
)
@Index('UQ_partner_pages_slug', ['slug'], { unique: true })
@Index('UQ_partner_pages_provider_id', ['provider_id'], { unique: true })
@Entity('partner_pages')
export class PartnerPage extends BaseEntity {
  /** Stoji na odštampanim QR kodovima, pa se posle nastanka ne menja. */
  @Column({ type: 'varchar', length: 80 })
  slug!: string;

  @Column({ type: 'uuid', nullable: true })
  provider_id!: string | null;

  @ManyToOne(() => Provider, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'provider_id',
    foreignKeyConstraintName: 'FK_partner_pages_provider_id',
  })
  provider?: Provider | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  salon_name!: string | null;

  /** Kuće čije ponude salon prikazuje; kod kuće se ne koristi. */
  @Column({ type: 'uuid', array: true, default: '{}' })
  offered_provider_ids!: string[];

  /** Interni ključ fajla (`DocumentStorageService`). */
  @Column({ type: 'varchar', length: 120, nullable: true })
  logo_key!: string | null;

  @Column({ type: 'varchar', length: 7, default: '#1d3fbf' })
  color!: string;

  @Column({ type: 'varchar', length: 80, nullable: true })
  headline!: string | null;

  @Column({ type: 'varchar', length: 400, nullable: true })
  intro!: string | null;

  @Column({ type: 'varchar', length: 25, nullable: true })
  phone!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email!: string | null;

  @Column({ type: 'varchar', length: 160, nullable: true })
  address!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  website!: string | null;

  @Column({ type: 'boolean', default: false })
  is_published!: boolean;
}
