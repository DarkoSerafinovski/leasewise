import { Injectable } from '@nestjs/common';
import type { Asset } from 'src/common/entities/asset.entity';
import type { FinancialProduct } from 'src/common/entities/financial-product.entity';
import { UserRole } from 'src/common/entities/user.entity';
import {
  calculateMonthlyHoldingCosts,
  compareScenarioTco,
  projectAssetResidualValue,
  type ScenarioKey,
  type ScenarioTco,
} from 'src/common/finance/tco';
import {
  buildBusinessCase,
  type BusinessCase,
  type BusinessInputs,
} from 'src/common/finance/business-case';
import { buildCrisisTest } from 'src/common/finance/crisis-test';
import type { CrisisAllocation } from 'src/common/finance/crisis-history';
import type { FinancingPlan } from 'src/common/finance/financing-plan';
import {
  resolveInvestmentCostRates,
  type InvestmentCostRates,
} from 'src/common/finance/investment-account';
import {
  buildInstallmentBurden,
  RATE_RISE_PP,
} from 'src/common/finance/installment-burden';
import {
  calculateProductInstallment,
  isRental,
} from 'src/common/finance/product-installment';
import {
  calculateTaxShield,
  type TaxSavings,
} from 'src/common/finance/tax-shield';
import {
  findDebtFixes,
  type FinancingQuote,
} from 'src/common/finance/debt-fixes';
import { assessReadiness } from 'src/common/finance/readiness';
import {
  assessSuitability,
  getDebtTargetPct,
  type SuitabilityAssessment,
} from 'src/common/finance/suitability';
import type {
  SimulationInsights,
  SimulationTaxShield,
  SimulationTco,
} from 'src/common/finance/simulation-insights.types';
import {
  UserFinancialContextService,
  type UserFinancialContext,
} from 'src/common/user-context/user-financial-context.service';

/** Osnovni rezultat financed/self-funding obračuna potreban za uvide. */
export interface BaseSimulationFigures {
  assetPrice: number;
  monthlyPayment: number;
  totalPaidToBank: number;
  netBenefit: number;
  totalInterest: number;
  /** Ugovorna godišnja kamata (nominalna + indeks). */
  annualRatePct: number;
}

export interface SimulationInsightsInput {
  simulationType: Exclude<ScenarioKey, 'cash'>;
  userId?: string;
  asset: Asset;
  product: FinancialProduct;
  loanTermMonths: number;
  /** Finansirani iznos (glavnica), osnovica za trošak obrade kredita. */
  principal: number;
  base: BaseSimulationFigures;
  portfolioAllocations: CrisisAllocation[];
  expectedReturnPct: number;
  costs: InvestmentCostRates;
  /** Rezerva za rate; 0 bez self-fundinga. */
  bufferMonths: number;
  /** Podaci koje firma može da unese. */
  businessInputs?: BusinessInputs;
}

/** Iz iznosa se dobija 19,9999...%, pa se zaokružuje. */
const getDownPaymentPct = ({ principal, base }: SimulationInsightsInput) =>
  Math.round((1 - principal / base.assetPrice) * 1e6) / 1e4;

/** Prihod korisnika bez profila. */
const UNKNOWN_INCOME: UserFinancialContext['income'] = {
  monthlyNetIncome: null,
  externalMonthlyDebt: 0,
  creditLimitsMonthly: 0,
  source: 'none',
};

function buildPlan(input: SimulationInsightsInput): FinancingPlan {
  const { asset, base, product } = input;
  return {
    scenario: input.simulationType,
    assetPrice: base.assetPrice,
    productType: product.product_type,
    annualRatePct: base.annualRatePct,
    processingFeePct: Number(product.conditions?.processing_fee_pct) || 0,
    downPaymentPct: getDownPaymentPct(input),
    months: input.loanTermMonths,
    bufferMonths: input.bufferMonths,
    costs: input.costs,
    vehicleValueAt: (month) =>
      projectAssetResidualValue(asset, base.assetPrice, month),
  };
}

const round = (n: number) => Math.round(n * 100) / 100;
const roundOrNull = (n: number | null) => (n === null ? null : round(n));

const roundSavings = (s: TaxSavings): TaxSavings => ({
  vat: round(s.vat),
  incomeTax: round(s.incomeTax),
  total: round(s.total),
});

function roundScenario(s: ScenarioTco): ScenarioTco {
  return {
    acquisitionCost: round(s.acquisitionCost),
    processingFee: round(s.processingFee),
    operatingCosts: round(s.operatingCosts),
    residualValue: roundOrNull(s.residualValue),
    totalCostOfOwnership: round(s.totalCostOfOwnership),
    economicCost: round(s.economicCost),
  };
}

/**
 * Dodatni uvidi uz financed/self-funding rezultat (Korak 2A): TCO sa
 * rezidualnom vrednošću i poređenjem sa kupovinom za keš, poreski štit za
 * pravna lica i podobnost (DTI + investicioni profil). Postojeća polja rezultata
 * se ne menjaju; uvidi idu u nova polja `tco`, `taxShield` i `suitability`.
 */
@Injectable()
export class BuildSimulationInsightsHandler {
  constructor(private readonly userContext: UserFinancialContextService) {}

  async execute(input: SimulationInsightsInput): Promise<SimulationInsights> {
    const context = input.userId
      ? await this.userContext.load(input.userId)
      : null;

    const tco = this.buildTco(input);
    const taxShield = this.buildTaxShield(input, tco, context);

    return {
      tco,
      taxShield,
      suitability: this.buildSuitability(input, context),
      businessCase: this.buildBusinessCase(input, tco, taxShield),
      crisisTest: buildCrisisTest({
        plan: buildPlan(input),
        expectedReturnPct: input.expectedReturnPct,
        allocations: input.portfolioAllocations,
        isVariable: Boolean(input.product.conditions?.is_variable),
        income: context?.income ?? UNKNOWN_INCOME,
        maxDtiAllowed: input.product.max_dti_allowed,
        savings: context?.savings ?? null,
      }),
    };
  }

  /** Poreska ušteda postoji samo za firme. */
  private buildBusinessCase(
    input: SimulationInsightsInput,
    tco: SimulationTco,
    taxShield: SimulationTaxShield | null,
  ): BusinessCase | null {
    if (!taxShield) return null;
    return buildBusinessCase({
      plan: {
        ...buildPlan(input),
        scenario: 'financed',
        bufferMonths: 0,
        costs: resolveInvestmentCostRates(),
      },
      servicesPerMonth: tco.monthlyInsurance + tco.monthlyMaintenance,
      taxSavingsVsCash: taxShield.savingsVsCash ?? 0,
      inputs: input.businessInputs ?? {},
    });
  }

  private buildSuitability(
    input: SimulationInsightsInput,
    context: UserFinancialContext | null,
  ): SuitabilityAssessment {
    const { asset, base, product, loanTermMonths: months } = input;
    const income = context?.income ?? UNKNOWN_INCOME;
    const suitability = assessSuitability({
      simulationType: input.simulationType,
      income,
      newInstallment: base.monthlyPayment,
      loanTermMonths: months,
      maxDtiAllowed: product.max_dti_allowed,
      requiredFunds: base.assetPrice,
      savings: context?.savings ?? null,
      profile: context?.profile ?? null,
      portfolioAllocations: input.portfolioAllocations,
    });

    const quote: FinancingQuote = {
      productType: product.product_type,
      assetPrice: base.assetPrice,
      annualRatePct: base.annualRatePct,
      downPaymentPct: getDownPaymentPct(input),
      months,
      maxTenureMonths: Number(product.conditions?.max_tenure_months ?? months),
      getResidualValue: (term) =>
        projectAssetResidualValue(asset, base.assetPrice, term),
    };
    const targetDtiPct = getDebtTargetPct(suitability.credit);
    const fixes =
      targetDtiPct === null
        ? null
        : findDebtFixes({
            quote,
            monthlyNetIncome: income.monthlyNetIncome,
            existingMonthlyDebt: income.externalMonthlyDebt,
            targetDtiPct,
          });
    const readiness = assessReadiness({
      quote,
      processingFeePct: Number(product.conditions?.processing_fee_pct ?? 0),
      income,
      maxDtiAllowed: product.max_dti_allowed,
      savings: context?.savings ?? null,
      employment: context?.employment ?? null,
      incomeVerified: context?.incomeVerified ?? false,
    });
    return {
      ...suitability,
      credit: { ...suitability.credit, fixes },
      readiness,
      burden: buildInstallmentBurden({
        income,
        monthlyPayment: base.monthlyPayment,
        months,
        paymentAfterRateRise: product.conditions?.is_variable
          ? calculateProductInstallment({
              productType: product.product_type,
              principal: input.principal,
              annualRatePct: base.annualRatePct + RATE_RISE_PP,
              months,
              residualValue: quote.getResidualValue(months),
            }).monthlyPayment
          : null,
      }),
    };
  }

  buildTco(input: SimulationInsightsInput): SimulationTco {
    const { asset, base, loanTermMonths: months } = input;
    const notes: string[] = [];

    const holding = calculateMonthlyHoldingCosts({
      insurances: asset.insurances,
      maintenances: asset.maintenances,
      annualPropertyTax: asset.property?.annual_property_tax,
    });
    const totalOperatingCosts = holding.monthlyTotal * months;
    if (holding.monthlyTotal === 0) {
      notes.push(
        'Za imovinu nisu uneti troškovi osiguranja ni održavanja, pa su troškovi držanja 0.',
      );
    }

    const residualValue = projectAssetResidualValue(
      asset,
      base.assetPrice,
      months,
    );
    if (residualValue === null) {
      notes.push(
        'Imovina nema tržišnu kategoriju, pa rezidualna vrednost nije uračunata u TCO.',
      );
    }

    const processingFeePct = Number(
      input.product.conditions?.processing_fee_pct ?? 0,
    );
    const processingFee =
      Number.isFinite(processingFeePct) && processingFeePct > 0
        ? (input.principal * processingFeePct) / 100
        : 0;

    const vehicleReturned = isRental(input.product.product_type);
    if (vehicleReturned) {
      notes.push(
        'Operativni lizing je zakup: vozilo se na kraju vraća, pa njegova vrednost ne umanjuje trošak.',
      );
    }

    const comparison = compareScenarioTco({
      cash: {
        acquisitionCost: base.assetPrice,
        processingFee: 0,
        operatingCosts: totalOperatingCosts,
        residualValue,
        netBenefitVsCash: 0,
      },
      [input.simulationType]: {
        acquisitionCost: base.totalPaidToBank,
        processingFee,
        operatingCosts: totalOperatingCosts,
        residualValue: vehicleReturned ? 0 : residualValue,
        netBenefitVsCash: base.netBenefit,
      },
    });

    notes.push(
      'Ekonomski trošak = TCO kupovine za keš umanjen za neto korist scenarija (prinos portfolija i oportunitetni trošak rata) i uvećan za trošak obrade.',
    );

    const scenarios: Partial<Record<ScenarioKey, ScenarioTco>> = {};
    for (const [key, value] of Object.entries(comparison.scenarios) as Array<
      [ScenarioKey, ScenarioTco]
    >) {
      scenarios[key] = roundScenario(value);
    }

    return {
      horizonMonths: months,
      monthlyInsurance: round(holding.monthlyInsurance),
      monthlyMaintenance: round(holding.monthlyMaintenance),
      monthlyPropertyTax: round(holding.monthlyPropertyTax),
      monthlyHoldingCost: round(holding.monthlyTotal),
      totalOperatingCosts: round(totalOperatingCosts),
      residualValue: roundOrNull(residualValue),
      residualValuePct:
        residualValue === null || base.assetPrice <= 0
          ? null
          : round((residualValue / base.assetPrice) * 100),
      depreciation:
        residualValue === null ? null : round(base.assetPrice - residualValue),
      valuationCategory: asset.marketCategory?.category_name ?? null,
      processingFee: round(processingFee),
      vehicleReturned,
      scenarios,
      cheapestScenario: comparison.cheapestScenario,
      notes,
    };
  }

  buildTaxShield(
    input: SimulationInsightsInput,
    tco: SimulationTco,
    context: UserFinancialContext | null,
  ): SimulationTaxShield | null {
    if (!context || context.role !== UserRole.BUSINESS) return null;

    const rules = input.product.tax_rules;
    if (!rules) {
      return {
        applicable: false,
        reason: 'Finansijski proizvod nema definisana poreska pravila.',
        isVatPayer: context.isVatPayer,
      };
    }

    const shield = calculateTaxShield({
      isRental: isRental(input.product.product_type),
      assetPrice: input.base.assetPrice,
      residualValue: tco.residualValue,
      totalInterest: input.base.totalInterest,
      processingFee: tco.processingFee,
      annualRatePct: input.base.annualRatePct,
      rules,
      isVatPayer: context.isVatPayer,
    });

    return {
      applicable: true,
      isVatPayer: context.isVatPayer,
      corporateTaxRatePct: shield.corporateTaxRatePct,
      vatDeductiblePct: shield.vatDeductiblePct,
      expenseRecognitionPct: shield.expenseRecognitionPct,
      vehicleValueIncluded: shield.vehicleValueIncluded,
      cash: roundSavings(shield.cash),
      financed: roundSavings(shield.financed),
      savingsVsCash: round(shield.savingsVsCash),
      financingCost: round(shield.financingCost),
      financingCostAfterTax: round(shield.financingCostAfterTax),
      annualRatePct: round(shield.annualRatePct),
      afterTaxRatePct: round(shield.afterTaxRatePct),
      isOffBalanceSheet: Boolean(rules.is_off_balance_sheet),
      depreciationAccelerationAllowed: Boolean(
        rules.depreciation_acceleration_allowed,
      ),
    };
  }
}
