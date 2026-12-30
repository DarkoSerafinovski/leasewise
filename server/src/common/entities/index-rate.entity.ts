import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { ProductCondition } from './product-condition.entity';

@Entity('index_rates')
export class IndexRate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  name!: string;

  @Column({
    type: 'decimal',
    precision: 6,
    scale: 3,
    comment: 'Trenutna vrednost stope (npr. 3.895)',
  })
  current_value!: number;

  /** Mesec (`GGGG-MM`) čiji je prosek preuzet sa ECB-a; `null` kod ručnog unosa. */
  @Column({ type: 'varchar', length: 7, nullable: true })
  source_period!: string | null;

  @UpdateDateColumn()
  last_updated!: Date;

  @OneToMany(() => ProductCondition, (condition) => condition.index_rate_ref)
  conditions!: ProductCondition[];
}
