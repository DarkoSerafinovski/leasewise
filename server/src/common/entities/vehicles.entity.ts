import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn } from 'typeorm';
import { Asset } from './asset.entity';

export enum FuelType {
  PETROL = 'petrol',
  DIESEL = 'diesel',
  ELECTRIC = 'electric',
  HYBRID = 'hybrid',
}

export enum BodyType {
  HATCHBACK = 'hatchback',
  SEDAN = 'sedan',
  WAGON = 'wagon',
  SUV = 'suv',
  COUPE = 'coupe',
  MINIVAN = 'minivan',
  PICKUP = 'pickup',
  VAN = 'van',
}

@Entity('vehicles')
export class Vehicle {
  @PrimaryColumn('uuid')
  asset_id!: string;

  @OneToOne(() => Asset, (a) => a.vehicle)
  @JoinColumn({ name: 'asset_id' })
  asset!: Asset;

  @Column()
  make!: string;

  @Column()
  model!: string;

  @Column()
  production_year!: number;

  @Column({ type: 'enum', enum: FuelType })
  fuel_type!: FuelType;

  @Column({ type: 'enum', enum: BodyType })
  body_type!: BodyType;
}
