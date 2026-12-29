import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Simulation } from './simulation.entity';
import type {
  SimulationRiskAnalysis,
  SimulationTaxShield,
  SimulationTco,
} from 'src/common/finance/simulation-insights.types';
import type { InvestmentCosts } from 'src/common/finance/investment-account';
import type { BusinessCase } from 'src/common/finance/business-case';
import type { CrisisTest } from 'src/common/finance/crisis-test';
import type { EarlyRepayment } from 'src/common/finance/early-repayment';
import type { WealthTimelinePoint } from 'src/common/finance/wealth-timeline';
import type { FinancingComparison } from 'src/common/finance/financing-comparison';
import type { Recommendations } from 'src/common/finance/recommendations';
import type { SuitabilityAssessment } from 'src/common/finance/suitability';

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

  // --- Uvidi Koraka 2A (JSON snimak u trenutku čuvanja; null za starije simulacije) ---

  @Column({ type: 'jsonb', nullable: true })
  tco!: SimulationTco | null;

  @Column({ type: 'jsonb', nullable: true })
  taxShield!: SimulationTaxShield | null;

  @Column({ type: 'jsonb', nullable: true })
  suitability!: SuitabilityAssessment | null;

  /** Ulaganje u sopstveni posao i vozilo koje zarađuje; samo za firme. */
  @Column({ type: 'jsonb', nullable: true })
  businessCase!: BusinessCase | null;

  /** Korak 2B: Monte Carlo + stres testovi (samo ako su zatraženi pri čuvanju). */
  @Column({ type: 'jsonb', nullable: true })
  riskAnalysis!: SimulationRiskAnalysis | null;

  /** Porez i provizija na ulaganja; null za simulacije računate bez njih. */
  @Column({ type: 'jsonb', nullable: true })
  investmentCosts!: InvestmentCosts | null;

  /**
   * Stanje po mesecima. `select: false`: predugačko za listu simulacija i za
   * prompt LLM-a, pa ga čitaju samo detalji i PDF simulacije.
   */
  @Column({ type: 'jsonb', nullable: true, select: false })
  investmentTimeline!: WealthTimelinePoint[] | null;

  /** Prevremena otplata i refinansiranje; `select: false` iz istog razloga. */
  @Column({ type: 'jsonb', nullable: true, select: false })
  earlyRepayment!: EarlyRepayment | null;

  /** Plan u krizama 2008. i 2020; `select: false` zbog nizova po mesecima. */
  @Column({ type: 'jsonb', nullable: true, select: false })
  crisisTest!: CrisisTest | null;

  /** Keš, kredit i lizing uporedo, sa ponudama iz trenutka čuvanja. */
  @Column({ type: 'jsonb', nullable: true })
  comparison!: FinancingComparison | null;

  /** Potreban prinos, učešće i rok, izračunati u trenutku čuvanja. */
  @Column({ type: 'jsonb', nullable: true })
  recommendations!: Recommendations | null;

  // --- Keš AI analize (Korak 1B) ---
  // `select: false`: tekst ne ide u detalje/listu simulacija ni u prompt za LLM,
  // već se čita eksplicitno u SimulationExplanationHandler.

  @Column({ type: 'text', nullable: true, select: false })
  aiAnalysis!: string | null;

  @Column({ type: 'timestamptz', nullable: true, select: false })
  aiAnalysisGeneratedAt!: Date | null;

  @Column({ type: 'varchar', length: 100, nullable: true, select: false })
  aiAnalysisModel!: string | null;
}
