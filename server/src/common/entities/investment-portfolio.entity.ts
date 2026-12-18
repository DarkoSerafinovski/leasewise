import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { PortfolioComposition } from './portfolio-composition.entity';

@Entity('investment_portfolios')
export class InvestmentPortfolio {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ default: false })
  is_active!: boolean;

  @Column({ default: 'EUR' })
  currency!: string;

  @Column('uuid')
  user_id!: string;

  @ManyToOne(() => User, (user) => user.portfolios)
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @OneToMany(() => PortfolioComposition, (comp) => comp.portfolio, {
    cascade: true,
  })
  compositions!: PortfolioComposition[];
}
