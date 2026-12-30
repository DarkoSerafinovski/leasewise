import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { User } from './user.entity';

/** Koliko je AI objašnjenja korisnik dobio u jednom mesecu. */
@Entity('ai_usage')
export class AiUsage {
  @PrimaryColumn('uuid', { primaryKeyConstraintName: 'PK_ai_usage' })
  user_id!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_ai_usage_user_id',
  })
  user!: User;

  /** Prvi dan meseca, po beogradskom vremenu. */
  @PrimaryColumn('date', { primaryKeyConstraintName: 'PK_ai_usage' })
  month!: string;

  @Column({ type: 'int' })
  count!: number;
}
