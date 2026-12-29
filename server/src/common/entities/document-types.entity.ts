import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { UserDocument } from './user-document.entity';

/** Kome je vrsta dokumenta namenjena. */
export enum DocumentAudience {
  ALL = 'all',
  INDIVIDUAL = 'individual',
  BUSINESS = 'business',
}

@Entity('document_types')
export class DocumentType {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  name!: string;

  @Column({ unique: true })
  code!: string;

  @Column({ default: false })
  is_mandatory!: boolean;

  @Column({
    type: 'enum',
    enum: DocumentAudience,
    default: DocumentAudience.ALL,
  })
  audience!: DocumentAudience;

  /** Odobren dokument potvrđuje prihod sa profila. */
  @Column({ default: false })
  proves_income!: boolean;

  @OneToMany(() => UserDocument, (ud) => ud.type)
  documents!: UserDocument[];
}
