import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';

/**
 * Jedna prijava na jednom uređaju. Refresh token se menja pri svakom
 * obnavljanju, a red ostaje isti. Čuva se samo heš tokena.
 */
@Index('IDX_user_sessions_user_id', ['user_id'])
@Entity('user_sessions')
export class UserSession {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  user_id!: string;

  @Column({ type: 'varchar', length: 64 })
  token_hash!: string;

  /** Token pre poslednje zamene (videti `checkRefreshToken`). */
  @Column({ type: 'varchar', length: 64, nullable: true })
  previous_token_hash!: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  rotated_at!: Date | null;

  /** Npr. `Chrome, Windows`. IP adresa i ceo `User-Agent` se ne čuvaju. */
  @Column({ type: 'varchar', length: 40, nullable: true })
  device!: string | null;

  @Column({ type: 'timestamptz' })
  expires_at!: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at!: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_user_sessions_user_id',
  })
  user!: User;
}
