import {
  evaluatePlan,
  getPlanFigures,
  type FinancingPlan,
} from './financing-plan';
import { isRental } from './product-installment';
import { requiredReturnPct } from './recommendations';
import { CORPORATE_INCOME_TAX_RATE } from './tax-shield';

/** Prinosi posla za koje se ishod uvek prikazuje, u % godišnje pre poreza. */
export const BUSINESS_RETURN_PCTS = [5, 10, 15, 20];
/** Slabiji meseci: zarada vozila manja za petinu. Naša pretpostavka. */
export const SLOW_INCOME_DROP_PCT = 20;

/**
 * Samo za firme: novac koji ne ode na vozilo ulaže se u sopstveni posao, a ne u
 * portfolio. Kupac za keš u posao ulaže iznos rate svakog meseca, pa je razlika
 * ista vrsta poređenja kao u simulaciji.
 *
 * Zarada posla se oporezuje porezom na dobit, pa je uračunata i poreska razlika
 * finansiranja (`taxSavingsVsCash`). Bez nje bi prag bio previsok.
 */
export interface OwnBusinessCase {
  /** Novac koji uz finansiranje ostaje firmi. */
  freedMoney: number;
  /** Prinos posla od kog je finansiranje bolje od keša; `null`: ni uz najviši. */
  breakEvenReturnPct: number | null;
  outcomes: { annualReturnPct: number; advantageVsCash: number }[];
  /** Prinos koji je firma unela, i isti ishod uz upola manji prinos. */
  own: {
    annualReturnPct: number;
    advantageVsCash: number;
    cautiousAdvantageVsCash: number;
  } | null;
}

/** Vozilo koje zarađuje (taksi, dostava, iznajmljivanje), bez vremenske vrednosti novca. */
export interface VehicleEarnings {
  monthlyPayment: number;
  servicesPerMonth: number;
  /** Zarada uz koju vozilo pokriva ratu, servise i osiguranje. */
  requiredMonthlyIncome: number;
  /**
   * Zarada uz koju se na kraju vrati sve plaćeno, i učešće, kada se uračuna
   * vrednost vozila; `null` kada ona nije poznata.
   */
  breakEvenMonthlyIncome: number | null;
  own: {
    monthlyIncome: number;
    /** Deo rate koji zarada pokriva posle servisa i osiguranja. */
    coveragePct: number;
    /** Ostaje (+) ili se doplaćuje (-) svakog meseca. */
    monthlyDifference: number;
    slowMonthlyDifference: number;
    /** Mesec u kom je vraćeno učešće sa obradom; `null`: ne do kraja roka. */
    paybackMonth: number | null;
    /** Za ceo rok, sa vrednošću vozila na kraju. */
    totalResult: number | null;
  } | null;
}

export interface BusinessCase {
  ownBusiness: OwnBusinessCase;
  vehicleEarnings: VehicleEarnings;
}

export interface BusinessInputs {
  businessReturnPct?: number;
  vehicleMonthlyIncome?: number;
}

const round = (value: number) => Math.round(value * 100) / 100;

function buildOwnBusiness(
  plan: FinancingPlan,
  taxSavingsVsCash: number,
  ownReturnPct: number | undefined,
): OwnBusinessCase {
  // Rate se plaćaju iz prihoda firme, a porez se plaća svake godine.
  const businessPlan: FinancingPlan = {
    ...plan,
    scenario: 'financed',
    costs: { taxPct: 0, feePct: 0 },
  };
  const advantage = (returnPct: number) =>
    evaluatePlan(businessPlan, returnPct * (1 - CORPORATE_INCOME_TAX_RATE))
      .advantageVsCash + taxSavingsVsCash;

  return {
    freedMoney: round(getPlanFigures(businessPlan).principal),
    breakEvenReturnPct: requiredReturnPct((pct) => advantage(pct) >= 0),
    outcomes: BUSINESS_RETURN_PCTS.map((annualReturnPct) => ({
      annualReturnPct,
      advantageVsCash: round(advantage(annualReturnPct)),
    })),
    own:
      ownReturnPct === undefined
        ? null
        : {
            annualReturnPct: ownReturnPct,
            advantageVsCash: round(advantage(ownReturnPct)),
            cautiousAdvantageVsCash: round(advantage(ownReturnPct / 2)),
          },
  };
}

function buildVehicleEarnings(
  plan: FinancingPlan,
  servicesPerMonth: number,
  monthlyIncome: number | undefined,
): VehicleEarnings {
  const { months } = plan;
  const figures = getPlanFigures(plan);
  const { monthlyPayment, upfront } = figures;
  const required = monthlyPayment + servicesPerMonth;
  const vehicleValue = plan.vehicleValueAt(months);
  // Zakupljeno vozilo se vraća, pa na kraju ne ostaje ništa.
  const valueAtEnd = isRental(plan.productType) ? 0 : vehicleValue;
  const breakEven =
    valueAtEnd === null ? null : required + (upfront - valueAtEnd) / months;

  let own: VehicleEarnings['own'] = null;
  if (monthlyIncome !== undefined) {
    const difference = monthlyIncome - required;
    const payback =
      upfront <= 0
        ? 0
        : difference > 0
          ? Math.ceil(upfront / difference)
          : Infinity;
    own = {
      monthlyIncome: round(monthlyIncome),
      coveragePct: round(
        (Math.max(monthlyIncome - servicesPerMonth, 0) / monthlyPayment) * 100,
      ),
      monthlyDifference: round(difference),
      slowMonthlyDifference: round(
        monthlyIncome * (1 - SLOW_INCOME_DROP_PCT / 100) - required,
      ),
      paybackMonth: difference >= 0 && payback <= months ? payback : null,
      totalResult:
        breakEven === null ? null : round((monthlyIncome - breakEven) * months),
    };
  }
  return {
    monthlyPayment: round(monthlyPayment),
    servicesPerMonth: round(servicesPerMonth),
    requiredMonthlyIncome: round(required),
    breakEvenMonthlyIncome:
      breakEven === null ? null : round(Math.max(breakEven, 0)),
    own,
  };
}

export function buildBusinessCase(input: {
  plan: FinancingPlan;
  servicesPerMonth: number;
  /** Koliko finansiranje štedi više poreza od keša, za ceo rok. */
  taxSavingsVsCash: number;
  inputs: BusinessInputs;
}): BusinessCase | null {
  const { plan, inputs } = input;
  if (getPlanFigures(plan).monthlyPayment <= 0) return null;
  return {
    ownBusiness: buildOwnBusiness(
      plan,
      input.taxSavingsVsCash,
      inputs.businessReturnPct,
    ),
    vehicleEarnings: buildVehicleEarnings(
      plan,
      input.servicesPerMonth,
      inputs.vehicleMonthlyIncome,
    ),
  };
}
