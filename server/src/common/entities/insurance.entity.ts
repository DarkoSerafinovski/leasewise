import { Asset } from 'src/common/entities/asset.entity';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

export enum InsuranceType {
  KASKO = 'Kasko',
  OBAVEZNO = 'Obavezno',
  OBJEKAT = 'Osiguranje_Objekta',
}

@Index('IDX_insurances_asset_id', ['asset_id'])
@Entity('insurances')
export class Insurance {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  asset_id!: string;

  @ManyToOne(() => Asset, (asset) => asset.insurances)
  @JoinColumn({ name: 'asset_id' })
  asset!: Asset;

  @Column({ type: 'enum', enum: InsuranceType })
  insurance_type!: InsuranceType;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  annual_premium!: number;
}
