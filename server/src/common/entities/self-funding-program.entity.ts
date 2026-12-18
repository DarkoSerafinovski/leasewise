import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Simulation } from './simulation.entity';

@Entity('self_funding_program')
export class SelfFundingProgram {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  simulationId!: string;

  @OneToOne(() => Simulation, (simulation) => simulation.selfFundingProgram, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'simulationId' })
  simulation!: Simulation;

  @Column({ type: 'int' })
  bufferMonths!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  bufferValue!: number;

  @Column({ type: 'boolean', default: true })
  isFullySelfSustained!: boolean;

  @Column({ type: 'int', nullable: true })
  depletedMonth!: number | null;
}
