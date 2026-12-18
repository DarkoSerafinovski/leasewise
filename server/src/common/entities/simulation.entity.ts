import { Asset } from './asset.entity';
import { FinancialProduct } from './financial-product.entity';
import { InvestmentPortfolio } from './investment-portfolio.entity';
import { SelfFundingProgram } from './self-funding-program.entity';
import { SimulationResult } from './simulation-results.entity';
import { User } from './user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  OneToOne,
  UpdateDateColumn,
} from 'typeorm';

@Entity('simulations')
export class Simulation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  user_id!: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column('uuid')
  asset_id!: string;

  @ManyToOne(() => Asset)
  @JoinColumn({ name: 'asset_id' })
  asset!: Asset;

  @Column('uuid')
  financial_product_id!: string;

  @ManyToOne(() => FinancialProduct)
  @JoinColumn({ name: 'financial_product_id' })
  product!: FinancialProduct;

  @Column('uuid', { nullable: true })
  portfolio_id!: string;

  @ManyToOne(() => InvestmentPortfolio)
  @JoinColumn({ name: 'portfolio_id' })
  portfolio!: InvestmentPortfolio;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  down_payment_pct!: number;

  @Column({ type: 'int' })
  loanTermMonths!: number;

  @Column({ type: 'varchar', length: 50, default: 'financed' })
  simulationType!: string;

  @OneToOne(() => SimulationResult, (result) => result.simulation, {
    cascade: true,
    nullable: true,
  })
  result!: SimulationResult;

  @OneToOne(() => SelfFundingProgram, (sf) => sf.simulation, {
    cascade: true,
    nullable: true,
  })
  selfFundingProgram!: SelfFundingProgram;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
