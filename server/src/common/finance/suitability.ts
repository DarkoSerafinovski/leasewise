import type { DebtFixes } from './debt-fixes';
import type { InstallmentBurden } from './installment-burden';
import { calculateDtiPercent } from './loan-math';
import type { Readiness } from './readiness';

/**
 * Podobnost korisnika za proizvod i strategiju (Korak 2A): kreditna sposobnost
 * (DTI) i investicioni profil (rizik/iskustvo).
 *
 * Sve ovde je **savetodavno**: simulacija se ne blokira, već dobija status i
 * upozorenja. Kada podaci fale (nema profila ili prihoda), status je
 * `unknown`, a simulacija radi kao ranije.
 */

/**
 * Deo odobrenog limita koji se računa kao mesečna obaveza, i kada se kartica
 * ili minus ne koriste. To je uobičajena praksa banaka, a ne propis.
 */
const CREDIT_LIMIT_MONTHLY_PCT = 5;
const CORPORATE_TAX_PCT = 15;

/**
 * Koliko puta zarada firme pokriva sve rate (DSCR): ispod donje vrednosti rata
 * je prevelika, a do gornje upozoravamo. Okvirne vrednosti, zavise od banke.
 */
export const MIN_DSCR = 1.25;
const SAFE_DSCR = 1.5;

/** Prihod i postojeće obaveze sa profila; za firme zarada posle poreza. */
export interface IncomeAndDebt {
  monthlyNetIncome: number | null;
  /** Rate i deo limita kartica i minusa. */
  externalMonthlyDebt: number;
  /** Deo gornjeg iznosa koji potiče od limita. */
  creditLimitsMonthly: number;
  source: 'individual' | 'business' | 'none';
}

export function resolveIncomeAndExternalDebt(user: {
  individualProfile?: {
    monthly_net_income: number | string;
    external_monthly_debt: number | string;
    credit_limits?: number | string;
  } | null;
  businessProfile?: {
    ebitda: number | string;
    net_profit?: number | string | null;
    external_monthly_debt: number | string;
    credit_limits?: number | string;
  } | null;
}): IncomeAndDebt {
  const profile = user.individualProfile ?? user.businessProfile;
  if (!profile) {
    return {
      monthlyNetIncome: null,
      externalMonthlyDebt: 0,
      creditLimitsMonthly: 0,
      source: 'none',
    };
  }
  const creditLimitsMonthly =
    (Number(profile.credit_limits ?? 0) * CREDIT_LIMIT_MONTHLY_PCT) / 100;
  const debt = {
    externalMonthlyDebt:
      Number(profile.external_monthly_debt) + creditLimitsMonthly,
    creditLimitsMonthly,
  };
  if (user.individualProfile) {
    return {
      monthlyNetIncome: Number(user.individualProfile.monthly_net_income),
      ...debt,
      source: 'individual',
    };
  }
  const { ebitda = 0, net_profit } = user.businessProfile ?? {};
  // Porez se procenjuje iz neto dobiti; bez nje (ili uz gubitak) ga nema.
  const profitTax =
    (Math.max(Number(net_profit ?? 0), 0) * CORPORATE_TAX_PCT) /
    (100 - CORPORATE_TAX_PCT);
  return {
    monthlyNetIncome: (Number(ebitda) - profitTax) / 12,
    ...debt,
    source: 'business',
  };
}

/** Do kog udela prihoda smeju sve rate zajedno, u %. */
export function getDebtLimits(
  source: IncomeAndDebt['source'],
  maxDtiAllowed: number | string,
): { maxPct: number; cautionPct: number } {
  // Granice ponuda važe za platu; za firme je DSCR zapisan kao udeo zarade.
  if (source === 'business') {
    return { maxPct: 100 / MIN_DSCR, cautionPct: 100 / SAFE_DSCR };
  }
  const maxPct = Number(maxDtiAllowed) * 100;
  return {
    maxPct,
    cautionPct: Math.max(
      Math.min(CAUTION_DTI_PCT, maxPct - CAUTION_MARGIN_PCT),
      0,
    ),
  };
}

/** Naniže na dve decimale, da 1,249 ne bi pisalo kao dovoljnih 1,25. */
export function toDscr(debtSharePct: number | null): number | null {
  return debtSharePct === null || debtSharePct <= 0
    ? null
    : Math.floor(10_000 / debtSharePct + 1e-6) / 100;
}

/**
 * Udeo prihoda od kog upozoravamo i kada ponuda dozvoljava više. To je naš
 * savet, a ne pravilo banke.
 */
const CAUTION_DTI_PCT = 40;
/** Kod ponuda sa nižom granicom upozorenje kreće ovoliko pre nje. */
const CAUTION_MARGIN_PCT = 5;

/** `caution`: u granici ponude, ali blizu nje. */
export type DebtZone = 'ok' | 'caution' | 'over';

export interface CreditCapacity {
  /** DTI sa novom ratom (%), null kada prihod nije pozitivan ili nije poznat. */
  projectedDtiPct: number | null;
  /** Najveći udeo prihoda u %: granica proizvoda, a za firme iz `MIN_DSCR`. */
  maxDtiAllowedPct: number;
  withinLimit: boolean | null;
  /** Udeo prihoda do kog je zaduženost bez upozorenja, u %. */
  cautionDtiPct: number;
  zone: DebtZone | null;
  /** Samo za firme: koliko puta zarada pokriva sve rate. */
  dscr: number | null;
  minDscr: number | null;
  /** Najveća rata koju korisnik može da preuzme za ovaj proizvod (≥ 0). */
  maxAffordableInstallment: number | null;
}

export function assessCreditCapacity(params: {
  monthlyNetIncome: number | null;
  existingMonthlyDebt: number;
  newInstallment: number;
  maxDtiAllowed: number | string;
  source?: IncomeAndDebt['source'];
}): CreditCapacity {
  const isBusiness = params.source === 'business';
  const { maxPct: maxDtiAllowedPct, cautionPct: cautionDtiPct } = getDebtLimits(
    params.source ?? 'individual',
    params.maxDtiAllowed,
  );
  const minDscr = isBusiness ? MIN_DSCR : null;
  const income = params.monthlyNetIncome;
  const dti =
    income === null
      ? null
      : calculateDtiPercent(
          params.existingMonthlyDebt + params.newInstallment,
          income,
        );

  if (dti === null || income === null) {
    return {
      projectedDtiPct: null,
      maxDtiAllowedPct,
      withinLimit: null,
      cautionDtiPct,
      zone: null,
      dscr: null,
      minDscr,
      maxAffordableInstallment: null,
    };
  }

  const withinLimit = dti <= maxDtiAllowedPct + 1e-9;
  return {
    projectedDtiPct: dti,
    maxDtiAllowedPct,
    withinLimit,
    cautionDtiPct,
    zone: !withinLimit ? 'over' : dti > cautionDtiPct + 1e-9 ? 'caution' : 'ok',
    dscr: isBusiness ? toDscr(dti) : null,
    minDscr,
    maxAffordableInstallment: Math.max(
      (income * maxDtiAllowedPct) / 100 - params.existingMonthlyDebt,
      0,
    ),
  };
}

/** Do kog udela predlozi treba da spuste rate; `null` kada nema šta da se menja. */
export function getDebtTargetPct({
  zone,
  maxDtiAllowedPct,
  cautionDtiPct,
}: CreditCapacity): number | null {
  if (zone === 'over') return maxDtiAllowedPct;
  return zone === 'caution' ? cautionDtiPct : null;
}

/**
 * Rizik klase imovine na skali 0–1, uporediv sa `risk_tolerances.max_risk_score`
 * (Konzervativan 0.25, Umeren 0.5, Agresivan 0.75, Spekulativan 1).
 */
export const ASSET_CLASS_RISK: Record<string, number> = {
  CASH: 0.05,
  FIXED_INCOME: 0.25,
  COMMODITY: 0.6,
  EQUITY: 0.7,
  CRYPTO: 1,
};

/** Klasa koja nije u tabeli se tretira kao rizična (konzervativno). */
const UNKNOWN_ASSET_CLASS_RISK = 0.75;

/** Ponderisani rizik portfolija (0–1), null kada portfolio nema alokacija. */
export function calculatePortfolioRiskScore(
  allocations: Array<{ asset_class?: string | null; allocation_pct: number }>,
): number | null {
  let weighted = 0;
  let total = 0;
  for (const a of allocations) {
    const pct = Number(a.allocation_pct);
    if (!(pct > 0)) continue;
    const risk =
      a.asset_class && a.asset_class in ASSET_CLASS_RISK
        ? ASSET_CLASS_RISK[a.asset_class]
        : UNKNOWN_ASSET_CLASS_RISK;
    weighted += pct * risk;
    total += pct;
  }
  return total > 0 ? weighted / total : null;
}

/** Self-funding oslanja rate na prinos portfolija: preporučuje se bar ovaj nivo iskustva. */
export const SELF_FUNDING_MIN_ACCESS_LEVEL = 2;

export interface InvestmentProfileSnapshot {
  riskToleranceName: string;
  maxRiskScore: number;
  experienceName: string;
  accessLevel: number;
  /** Do kada novac može zatrebati; `null` kada nema granice ili odgovora. */
  horizonMonths: number | null;
  /** Odgovor da li bi korisnik sam plaćao ratu; `null` kada nije pitan. */
  lossCapacity: number | null;
  /** Upitnik je stariji od godinu dana. */
  isExpired: boolean;
}

/** Od ovog odgovora (`lossCapacity`) korisnik može sam da plaća veći deo rate. */
const SELF_FUNDING_MIN_LOSS_CAPACITY = 2;

export type SuitabilityStatus =
  | 'ok'
  | 'warning'
  | 'not_recommended'
  | 'unknown';

export interface SuitabilityAssessment {
  status: SuitabilityStatus;
  credit: CreditCapacity & {
    incomeSource: IncomeAndDebt['source'];
    existingMonthlyDebt: number;
    /** Šta spušta zaduženost; `null` kada nije potrebno. */
    fixes?: DebtFixes | null;
  };
  investment: {
    profile: InvestmentProfileSnapshot | null;
    portfolioRiskScore: number | null;
    riskWithinTolerance: boolean | null;
  };
  warnings: string[];
  /** Ocena spremnosti za zahtev; starije simulacije je nemaju. */
  readiness?: Readiness | null;
  /** Udeo rate u plati kroz godine; nema ga za firme i starije simulacije. */
  burden?: InstallmentBurden | null;
}

const fmt = (n: number) => n.toFixed(2);

export function assessSuitability(params: {
  simulationType: 'financed' | 'self_funding';
  income: IncomeAndDebt;
  newInstallment: number;
  loanTermMonths: number;
  maxDtiAllowed: number | string;
  /** Cena vozila: simulacija polazi od toga da korisnik ima ceo iznos. */
  requiredFunds?: number;
  /** Ušteđevina sa profila; `null` kada nije uneta. */
  savings?: number | null;
  profile: InvestmentProfileSnapshot | null;
  portfolioAllocations: Array<{
    asset_class?: string | null;
    allocation_pct: number;
  }>;
}): SuitabilityAssessment {
  const warnings: string[] = [];
  let blocking = false;

  const existingMonthlyDebt = params.income.externalMonthlyDebt;
  const capacity = assessCreditCapacity({
    monthlyNetIncome: params.income.monthlyNetIncome,
    existingMonthlyDebt,
    newInstallment: params.newInstallment,
    maxDtiAllowed: params.maxDtiAllowed,
    source: params.income.source,
  });
  const isBusiness = params.income.source === 'business';

  if (capacity.withinLimit === false) {
    blocking = true;
    warnings.push(
      isBusiness
        ? `Zarada firme pokriva sve rate ${fmt(capacity.dscr ?? 0)} puta, a potrebno je bar ${fmt(MIN_DSCR)}. Najveća prihvatljiva rata je ${fmt(capacity.maxAffordableInstallment ?? 0)} €.`
        : `Rata podiže DTI na ${fmt(capacity.projectedDtiPct ?? 0)}%, iznad limita proizvoda od ${fmt(capacity.maxDtiAllowedPct)}%. Najveća prihvatljiva rata je ${fmt(capacity.maxAffordableInstallment ?? 0)} €.`,
    );
  } else if (capacity.zone === 'caution') {
    warnings.push(
      isBusiness
        ? `Zarada firme pokriva sve rate ${fmt(capacity.dscr ?? 0)} puta. Dovoljno je ${fmt(MIN_DSCR)}, ali savetujemo bar ${fmt(SAFE_DSCR)}.`
        : `Rata podiže DTI na ${fmt(capacity.projectedDtiPct ?? 0)}%. To je u granici ponude (${fmt(capacity.maxDtiAllowedPct)}%), ali savetujemo najviše ${fmt(capacity.cautionDtiPct)}%.`,
    );
  } else if (capacity.withinLimit === null) {
    warnings.push(
      'Nema podatka o pozitivnom prihodu, pa zaduženost nije proverena.',
    );
  }

  const { savings = null, requiredFunds = 0 } = params;
  const lacksFunds = savings !== null && savings < requiredFunds;
  if (lacksFunds) {
    warnings.push(
      `Simulacija polazi od toga da imate celu cenu vozila (${fmt(requiredFunds)} €), a na profilu je ušteđevina ${fmt(savings)} €. Sa manje novca ulažete manje, pa je i ishod slabiji.`,
    );
  }

  const profile = params.profile;
  const portfolioRiskScore = calculatePortfolioRiskScore(
    params.portfolioAllocations,
  );
  let riskWithinTolerance: boolean | null = null;
  const isSelfFunding = params.simulationType === 'self_funding';
  const lacksExperience =
    isSelfFunding &&
    profile !== null &&
    profile.accessLevel < SELF_FUNDING_MIN_ACCESS_LEVEL;
  const exceedsHorizon =
    profile !== null &&
    profile.horizonMonths !== null &&
    params.loanTermMonths > profile.horizonMonths;
  const cannotCoverLoss =
    isSelfFunding &&
    profile !== null &&
    profile.lossCapacity !== null &&
    profile.lossCapacity < SELF_FUNDING_MIN_LOSS_CAPACITY;

  if (profile) {
    if (portfolioRiskScore !== null) {
      riskWithinTolerance = portfolioRiskScore <= profile.maxRiskScore + 1e-9;
      if (!riskWithinTolerance) {
        warnings.push(
          `Rizik portfolija (${fmt(portfolioRiskScore)}) je iznad tolerancije profila „${profile.riskToleranceName}“ (${fmt(profile.maxRiskScore)}).`,
        );
      }
    }
    if (lacksExperience) {
      warnings.push(
        `Self-funding se oslanja na prinos portfolija. Za nivo iskustva „${profile.experienceName}“ preporučuje se finansiranje bez oslanjanja na portfolio.`,
      );
    }
    if (exceedsHorizon) {
      warnings.push(
        `U upitniku ste odgovorili da vam novac može zatrebati u roku od ${profile.horizonMonths} meseci, a plan traje ${params.loanTermMonths}. Ako ga povučete ranije, možda ćete prodavati u padu, a rate ostaju. Izaberite kraći rok ili uložite samo novac koji vam neće trebati.`,
      );
    }
    if (cannotCoverLoss) {
      warnings.push(
        profile.lossCapacity === 0
          ? 'U upitniku ste odgovorili da ratu ne biste mogli sami da plaćate. U self-fundingu uloženi novac može da se potroši pre kraja roka, a rate tada padaju na vas.'
          : 'U upitniku ste odgovorili da biste ratu sami plaćali samo nekoliko meseci. Ako se uloženi novac potroši ranije, to neće biti dovoljno, pa razmislite o većoj rezervi ili učešću.',
      );
    }
    if (profile.isExpired) {
      warnings.push(
        'Upitnik o riziku ste popunili pre više od godinu dana. Odgovorite ponovo, jer se okolnosti menjaju.',
      );
    }
  } else {
    warnings.push(
      'Investicioni profil nije popunjen, pa rizik portfolija nije upoređen sa tolerancijom.',
    );
  }

  const hasAnyData = capacity.withinLimit !== null || profile !== null;
  const hasRealWarnings =
    blocking ||
    lacksFunds ||
    capacity.zone === 'caution' ||
    riskWithinTolerance === false ||
    lacksExperience ||
    exceedsHorizon ||
    cannotCoverLoss;

  const status: SuitabilityStatus = blocking
    ? 'not_recommended'
    : !hasAnyData
      ? 'unknown'
      : hasRealWarnings || capacity.withinLimit === null || profile === null
        ? 'warning'
        : 'ok';

  return {
    status,
    credit: {
      ...capacity,
      incomeSource: params.income.source,
      existingMonthlyDebt,
    },
    investment: {
      profile,
      portfolioRiskScore,
      riskWithinTolerance,
    },
    warnings,
  };
}
