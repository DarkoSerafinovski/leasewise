import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('individual_profile')
export class IndividualProfile {
  @PrimaryColumn()
  user_id!: string;

  @OneToOne(() => User, (u) => u.individualProfile)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column()
  first_name!: string;

  @Column()
  last_name!: string;

  @Column({
    type: 'enum',
    enum: ['employed', 'self_employed', 'unemployed'],
  })
  employment_status!: string;

  @Column({ type: 'timestamp', nullable: true })
  employment_start_date!: Date | null;

  @Column({ type: 'boolean', nullable: true })
  is_permanently_employed!: boolean | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  monthly_net_income!: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  external_monthly_debt!: number;

  /** Novac koji korisnik ima; `null` kada nije unet. */
  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  savings!: number | null;

  /** Zbir odobrenih limita na karticama i dozvoljenog minusa. */
  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  credit_limits!: number;
}
