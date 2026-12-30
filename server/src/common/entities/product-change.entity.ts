import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { FinancialProduct } from './financial-product.entity';
import { User } from './user.entity';

export type ChangeValue = string | number | boolean | null;

/** Jedno promenjeno polje; naziv za prikaz određuje klijent. */
export interface FieldChange {
  field: string;
  before: ChangeValue;
  after: ChangeValue;
}

export type ProductChangeAction = 'created' | 'updated';

/** Ko je i kada menjao ponudu. Red se samo dodaje, nikad ne menja. */
@Index('IDX_product_changes_product_id', ['product_id'])
@Index('IDX_product_changes_author_id', ['author_id'])
@Entity('product_changes')
export class ProductChange {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  product_id!: string;

  @ManyToOne(() => FinancialProduct, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'product_id',
    foreignKeyConstraintName: 'FK_product_changes_product_id',
  })
  product!: FinancialProduct;

  @Column({ type: 'uuid', nullable: true })
  author_id!: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({
    name: 'author_id',
    foreignKeyConstraintName: 'FK_product_changes_author_id',
  })
  author!: User | null;

  /** Uloga u trenutku izmene. */
  @Column({ type: 'varchar', length: 16 })
  author_role!: string;

  @Column({ type: 'varchar', length: 16 })
  action!: ProductChangeAction;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  changes!: FieldChange[];

  @CreateDateColumn({ type: 'timestamptz' })
  created_at!: Date;
}
