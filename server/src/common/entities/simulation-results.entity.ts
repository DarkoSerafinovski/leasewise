import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Simulation } from './simulation.entity';

@Entity('simulation_results')
export class SimulationResult {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  simulationId!: string;

  @OneToOne(() => Simulation, (simulation) => simulation.result, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'simulationId' })
  simulation!: Simulation;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  assetPrice!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  monthlyPayment!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalDownPayment!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalInstallmentsPaid!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalInterest!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalPaidToBank!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalOutOfPocket!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  totalFromInvestments!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  initialPortfolioValue!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  finalPortfolioValue!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  portfolioProfit!: number;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  netBenefit!: number;

  @Column()
  message!: string;
}
