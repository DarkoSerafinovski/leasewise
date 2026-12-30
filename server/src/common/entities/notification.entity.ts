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
import { Inquiry } from './inquiry.entity';
import { User } from './user.entity';

export enum NotificationType {
  REFINANCING = 'refinancing',
  RATE_CHANGE = 'rate_change',
  /** Za kuću: stigao je upit, ili ga je kupac povukao. */
  INQUIRY_NEW = 'inquiry_new',
  INQUIRY_WITHDRAWN = 'inquiry_withdrawn',
  /** Za kupca: kuća je promenila stanje upita. */
  INQUIRY_STATUS = 'inquiry_status',
}

@Index('IDX_notifications_user_id', ['user_id'])
@Index('IDX_notifications_financing_id', ['financing_id'])
@Index('IDX_notifications_inquiry_id', ['inquiry_id'])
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

  @Column({ type: 'uuid', nullable: true })
  financing_id!: string | null;

  @ManyToOne(() => Financing, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({
    name: 'financing_id',
    foreignKeyConstraintName: 'FK_notifications_financing_id',
  })
  financing!: Financing | null;

  @Column({ type: 'uuid', nullable: true })
  inquiry_id!: string | null;

  @ManyToOne(() => Inquiry, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({
    name: 'inquiry_id',
    foreignKeyConstraintName: 'FK_notifications_inquiry_id',
  })
  inquiry!: Inquiry | null;

  @Column({ type: 'varchar', length: 32 })
  type!: NotificationType;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  body!: string;

  @Column({ type: 'timestamptz', nullable: true })
  read_at!: Date | null;

  /** Vodi ga samo poruka o refinansiranju, koja se šalje najviše jednom. */
  @Column({ type: 'timestamptz', nullable: true })
  emailed_at!: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at!: Date;
}
