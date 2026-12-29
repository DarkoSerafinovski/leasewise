import { User } from 'src/common/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DocumentType } from './document-types.entity';

export enum DocumentStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

@Index('IDX_user_documents_user_id', ['user_id'])
@Index('IDX_user_documents_status', ['status'])
@Entity('user_documents')
export class UserDocument {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  user_id!: string;

  @Column()
  doc_type_id!: number;

  /** Relativni ključ u skladištu (`<userId>/<uuid>.<ext>`), ne javni URL. */
  @Column()
  file_url!: string;

  /** Originalno ime fajla (samo za prikaz i preuzimanje). */
  @Column({ type: 'varchar', length: 255, nullable: true })
  original_name!: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  mime_type!: string | null;

  @Column({ type: 'int', nullable: true })
  size_bytes!: number | null;

  @Column({
    type: 'enum',
    enum: DocumentStatus,
    default: DocumentStatus.PENDING,
  })
  status!: DocumentStatus;

  @Column({ type: 'text', nullable: true })
  rejection_reason!: string | null;

  /** Prihod sa profila koji dokument potvrđuje; `null` kod ostalih vrsta. */
  @Column({ type: 'numeric', precision: 18, scale: 2, nullable: true })
  verified_income!: number | null;

  @Column({ type: 'timestamp', nullable: true })
  verified_at!: Date | null;

  @CreateDateColumn()
  uploaded_at!: Date;

  @ManyToOne(() => User, (u) => u.documents)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => DocumentType, (d) => d.documents)
  @JoinColumn({ name: 'doc_type_id' })
  type!: DocumentType;
}
