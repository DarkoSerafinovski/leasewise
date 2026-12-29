import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';
import { PortfolioComposition } from './portfolio-composition.entity';

@Index('IDX_investment_portfolios_user_id_active', ['user_id', 'is_active'])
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
