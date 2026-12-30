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

export enum AccountTokenPurpose {
  PASSWORD_RESET = 'password_reset',
  EMAIL_CONFIRMATION = 'email_confirmation',
  PARTNER_INVITE = 'partner_invite',
}

/** Linkovi preko kojih se postavlja lozinka; nova lozinka ih sve poništava. */
export const PASSWORD_PURPOSES = [
  AccountTokenPurpose.PASSWORD_RESET,
  AccountTokenPurpose.PARTNER_INVITE,
];

/** Jednokratan link iz emaila. Čuva se samo heš, pa baza ne otkriva link. */
@Index('IDX_account_tokens_user_id', ['user_id'])
@Entity('account_tokens')
export class AccountToken {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  user_id!: string;

  @Column({ type: 'varchar', length: 32 })
  purpose!: AccountTokenPurpose;

  @Column({ type: 'varchar', length: 64, unique: true })
  token_hash!: string;

  @Column({ type: 'timestamptz' })
  expires_at!: Date;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at!: Date;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_account_tokens_user_id',
  })
  user!: User;
}
