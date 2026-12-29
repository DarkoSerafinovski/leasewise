import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Financing } from './financing.entity';
import { User } from './user.entity';

export enum NotificationType {
  REFINANCING = 'refinancing',
  RATE_CHANGE = 'rate_change',
}

@Index('IDX_notifications_user_id', ['user_id'])
@Index('IDX_notifications_financing_id', ['financing_id'])
@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  user_id!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_notifications_user_id',
  })
  user!: User;

  @Column('uuid')
  financing_id!: string;

  @ManyToOne(() => Financing, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'financing_id',
    foreignKeyConstraintName: 'FK_notifications_financing_id',
  })
  financing!: Financing;

  @Column({ type: 'varchar', length: 32 })
  type!: NotificationType;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column({ type: 'timestamptz', nullable: true })
  read_at!: Date | null;

  /** Šalje se samo poruka o refinansiranju, najviše jednom. */
  @Column({ type: 'timestamptz', nullable: true })
  emailed_at!: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at!: Date;
}
