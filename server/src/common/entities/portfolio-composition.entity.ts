import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { InvestmentPortfolio } from './investment-portfolio.entity';
import { MarketInstrument } from './market-instrument.entity';

@Index('IDX_portfolio_compositions_portfolio_id', ['portfolio_id'])
@Index('IDX_portfolio_compositions_instrument_id', ['instrument_id'])
@Entity('portfolio_compositions')
export class PortfolioComposition {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  portfolio_id!: string;

  @Column('uuid')
  instrument_id!: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  allocation_pct!: number;

  @ManyToOne(() => InvestmentPortfolio, (p) => p.compositions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'portfolio_id' })
  portfolio!: InvestmentPortfolio;

  @ManyToOne(() => MarketInstrument, (mi) => mi.compositions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'instrument_id' })
  instrument!: MarketInstrument;
}
