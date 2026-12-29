import type { Simulation } from 'src/common/entities/simulation.entity';
import { describeDebtFixes } from 'src/common/finance/debt-fixes';
import type { FinancingWay } from 'src/common/finance/financing-comparison';
import { TARGET_SUCCESS_PCT } from 'src/common/finance/recommendations';
import { formatMonths } from 'src/common/text/months';

/** Ispod ove razlike ishod se smatra istim. */
const EQUAL_EUR = 1;

export const SECTION_TITLES = [
  'Zašto je ishod takav',
  'Na šta da pazite',
  'Šta možete da uradite',
] as const;

export interface ExplanationSection {
  title: string;
  paragraphs: string[];
}

export type Outcome = 'better' | 'worse' | 'equal';

/**
 * Sve što se o simulaciji sme reći, kao gotove rečenice. Zaključak i brojeve
 * određuje server, a LLM ih samo povezuje, jer ume da pogrešno protumači ko je
 * u prednosti. Isti tekst se prikazuje kada LLM nije dostupan.
 *
 * Tekst odlazi spoljnom servisu: ovde ne idu ime, email, plata ni ušteđevina.
 */
export interface SimulationFacts {
  outcome: Outcome;
  summary: string;
  sections: ExplanationSection[];
}

const money = (value: number) =>
  `${Math.round(value).toLocaleString('sr-Latn-RS')} €`;

const percent = (value: number) =>
  `${value.toLocaleString('sr-Latn-RS', { maximumFractionDigits: 1 })}%`;

const WITH_WAY: Record<FinancingWay, string> = {
  cash: 'uz kupovinu za keš',
  loan: 'uz kredit',
  financial_lease: 'uz finansijski lizing',
  operating_lease: 'uz operativni lizing',
};

const WITH_PRODUCT: Record<string, string> = {
  CASH_LOAN: WITH_WAY.loan,
  MORTGAGE: WITH_WAY.loan,
  FINANCIAL_LEASE: WITH_WAY.financial_lease,
  OPERATING_LEASE: WITH_WAY.operating_lease,
};

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);

const comparedToCash = (difference: number) =>
  Math.abs(difference) < EQUAL_EUR
    ? 'imate isto kao uz keš'
    : `imate ${money(Math.abs(difference))} ${difference > 0 ? 'više' : 'manje'} nego uz keš`;

function describeSuccess(successPct: number): string {
  if (successPct >= 99) return 'u skoro svima';
  if (successPct < 1) return 'skoro ni u jednom';
  return `u ${percent(Math.round(successPct))} njih`;
}

/** Ista razlika kao na strani izveštaja (`getCashAdvantage`). */
function getAdvantage({ result, simulationType }: Simulation): number {
  const scenarios = result.tco?.scenarios;
  const current =
    simulationType === 'self_funding'
      ? scenarios?.self_funding
      : scenarios?.financed;
  return scenarios?.cash && current
    ? scenarios.cash.economicCost - current.economicCost
    : Number(result.netBenefit);
}

export function buildSimulationFacts(simulation: Simulation): SimulationFacts {
  const { result } = simulation;
  const advantage = getAdvantage(simulation);
  const outcome: Outcome =
    Math.abs(advantage) < EQUAL_EUR
      ? 'equal'
      : advantage > 0
        ? 'better'
        : 'worse';
  const withProduct =
    WITH_PRODUCT[simulation.product.product_type] ?? 'uz finansiranje';
  const isRental = result.tco?.vehicleReturned === true;

  const summary =
    outcome === 'equal'
      ? `${capitalize(withProduct)} na kraju imate isto kao da ste vozilo platili u kešu.`
      : `${capitalize(withProduct)} na kraju imate ${money(Math.abs(advantage))} ${outcome === 'better' ? 'više' : 'manje'} nego da ste vozilo platili u kešu.`;

  const paragraphs = [
    buildReasons(simulation, advantage, isRental),
    buildRisks(simulation, isRental),
    buildAdvice(simulation),
  ];
  return {
    outcome,
    summary,
    sections: SECTION_TITLES.map((title, index) => ({
      title,
      paragraphs: paragraphs[index],
    })),
  };
}

function buildReasons(
  simulation: Simulation,
  advantage: number,
  isRental: boolean,
): string[] {
  const { result, selfFundingProgram: program } = simulation;
  const isSelfFunding = simulation.simulationType === 'self_funding';
  const months = simulation.loanTermMonths;
  const downPayment = Number(result.totalDownPayment);
  const lines = [
    `${simulation.asset.name} košta ${money(Number(result.assetPrice))}. ${
      downPayment > 0
        ? `Dajete učešće od ${money(downPayment)}, a zatim`
        : 'Bez učešća, plaćate'
    } ${money(Number(result.monthlyPayment))} mesečno, ukupno ${formatMonths(months)}.`,
  ];
  if (isRental) {
    lines.push(
      'Ovo je zakup: vozilo na kraju vraćate lizing kući i ono ne ostaje vaše.',
    );
  }
  if (isSelfFunding) {
    lines.push(
      `Rate ne plaćate iz prihoda, već ih plaća novac koji ste uložili umesto da ga date za vozilo.${
        program?.bufferMonths
          ? ` Sa strane stoji rezerva za rate, dovoljna za ${formatMonths(program.bufferMonths)}.`
          : ''
      }`,
    );
  }

  const fee = result.tco?.processingFee ?? 0;
  const cost = Number(result.totalInterest) + fee;
  const earnings = advantage + cost;
  lines.push(
    `Finansiranje košta ${money(cost)}: to su ${isRental ? 'naknada lizing kući' : 'kamata'} i obrada zahteva za ceo rok.`,
  );
  if (earnings > 0) {
    lines.push(
      `Novac koji uz finansiranje ostaje uložen donosi ${money(earnings)} više nego što biste zaradili da ste celo vozilo odmah platili. To je ${
        Math.abs(advantage) < EQUAL_EUR
          ? 'isto koliko i trošak finansiranja, pa je ishod isti.'
          : advantage > 0
            ? 'više od troška finansiranja, i zato je finansiranje bolje od keša.'
            : 'manje od troška finansiranja, i zato je keš bolji od finansiranja.'
      }`,
    );
  }

  const taxSaving = result.taxShield?.applicable
    ? (result.taxShield.savingsVsCash ?? 0)
    : 0;
  if (taxSaving > 0) {
    lines.push(
      `Firma uz ovo finansiranje plaća ${money(taxSaving)} manje poreza nego uz keš. Taj iznos nije uračunat u ishod i važi samo ako firma ima oporezivu dobit.`,
    );
  }
  return lines;
}

function buildRisks(simulation: Simulation, isRental: boolean): string[] {
  const { result, selfFundingProgram: program } = simulation;
  const { recommendations, suitability } = result;
  const lines: string[] = [];

  if (recommendations) {
    const { expectedReturnPct, cautiousReturnPct, requiredReturn } =
      recommendations;
    const chosen = recommendations.downPayments.find((v) => v.isChosen);
    lines.push(
      `Računamo da ulaganje donosi ${percent(expectedReturnPct)} godišnje, a to niko ne garantuje.${
        chosen
          ? ` Ako donese samo ${percent(cautiousReturnPct)}, na kraju ${comparedToCash(chosen.cautiousAdvantageVsCash)}.`
          : ''
      }`,
    );
    lines.push(
      requiredReturn.beatCashPct === null
        ? 'Pod ovim uslovima keš je bolji i kada ulaganje donosi mnogo.'
        : `Finansiranje je bolje od keša tek kada ulaganje donosi više od ${percent(requiredReturn.beatCashPct)} godišnje.`,
    );
  } else {
    lines.push(
      'Ishod zavisi od prinosa ulaganja, a njega niko ne garantuje. Ako ulaganje donese manje od očekivanog, i vi na kraju imate manje.',
    );
  }

  const monteCarlo = result.riskAnalysis?.monteCarlo;
  if (program && !program.isFullySelfSustained) {
    lines.push(
      program.depletedMonth !== null
        ? `Uloženi novac se troši do kraja u ${program.depletedMonth}. mesecu. Posle toga rate plaćate sami.`
        : 'Uloženi novac ne pokriva sve rate, pa deo plaćate sami.',
    );
  }
  if (monteCarlo && monteCarlo.mode !== 'deterministic') {
    const shortfall = monteCarlo.totalShortfall.p90;
    lines.push(
      `Isprobali smo mnogo mogućih kretanja berze: ${describeSuccess(monteCarlo.successProbabilityPct)} uloženi novac sam plaća sve rate.${
        shortfall >= EQUAL_EUR
          ? ` U 10% najlošijih doplaćujete bar ${money(shortfall)}.`
          : ''
      }`,
    );
  }

  // Bez podatka koliko meseci novac traje, jer bi otkrio ušteđevinu.
  const crisis = result.crisisTest?.scenarios.find(
    ({ key }) => key === 'crisis_2008',
  );
  if (crisis && crisis.dropPct > 0) {
    lines.push(
      `Ako se odmah ponovi kriza iz 2008. godine, ulaganje u najgorem trenutku vredi ${percent(crisis.dropPct)} manje, a na kraju ${comparedToCash(crisis.advantageVsCash)}.`,
    );
  }

  const credit = suitability?.credit;
  if (credit?.zone && credit.zone !== 'ok') {
    if (credit.dscr !== null && credit.minDscr !== null) {
      lines.push(
        `Zarada firme pokriva sve rate ${credit.dscr.toLocaleString('sr-Latn-RS', { maximumFractionDigits: 2 })} puta, a traži se bar ${credit.minDscr.toLocaleString('sr-Latn-RS')}.`,
      );
    } else if (credit.projectedDtiPct !== null) {
      lines.push(
        `Sve vaše rate zajedno bi uzimale ${percent(credit.projectedDtiPct)} prihoda. ${
          credit.zone === 'over'
            ? `Granica ove ponude je ${percent(credit.maxDtiAllowedPct)}, pa zahtev verovatno ne bi prošao.`
            : `To je u granici ponude, ali savetujemo najviše ${percent(credit.cautionDtiPct)}.`
        }`,
      );
    }
  }
  if (suitability?.investment.riskWithinTolerance === false) {
    lines.push(
      'Portfolio je rizičniji od onoga što ste naveli u upitniku o riziku.',
    );
  }

  const chosenWay = result.comparison?.ways.find((way) => way.isChosen);
  const rateRise = suitability?.burden?.rateRise;
  if (rateRise) {
    lines.push(
      `Kamata je promenljiva. Ako poraste za ${rateRise.ratePp} procentna poena, rata bi bila ${money(rateRise.monthlyPayment)}.`,
    );
  } else if (chosenWay?.isVariable) {
    lines.push('Kamata je promenljiva, pa rata može da poraste.');
  }
  if (lines.length < 2) {
    lines.push(
      isRental
        ? 'Pre potpisivanja proverite koliko kilometara je dozvoljeno i šta se naplaćuje pri vraćanju vozila.'
        : 'Pre potpisivanja proverite da li je kamata fiksna i kolika je naknada za prevremenu otplatu.',
    );
  }
  return lines;
}

function buildAdvice(simulation: Simulation): string[] {
  const { comparison, recommendations, suitability } = simulation.result;
  const lines: string[] = [];

  const chosen = comparison?.ways.find((way) => way.isChosen);
  const best = comparison?.ways[0];
  if (chosen && best) {
    const difference = best.totalAtEnd - chosen.totalAtEnd;
    lines.push(
      best.isChosen || difference < EQUAL_EUR
        ? 'Od svih načina koje smo uporedili, vaš izbor na kraju daje najviše.'
        : `Od svih načina koje smo uporedili, najviše imate ${WITH_WAY[best.way]}: ${money(difference)} više nego uz vaš izbor.`,
    );
  }

  const remedies = recommendations?.remedies;
  if (remedies) {
    const options = [
      remedies.extraCapital !== null &&
        `da na početku uložite još ${money(remedies.extraCapital)}`,
      remedies.monthlyContribution !== null &&
        `da od svake rate sami platite ${money(remedies.monthlyContribution)}`,
    ].filter((option) => option !== false);
    if (options.length > 0) {
      lines.push(
        `Da bi plan uspeo u bar ${TARGET_SUCCESS_PCT}% ishoda, dovoljno je ${options.join(', ili ')}.`,
      );
    }
  }

  const fixes = suitability?.credit.fixes;
  if (fixes) {
    lines.push(
      ...describeDebtFixes(fixes)
        .slice(0, 2)
        .map((line) => line.replace(/ EUR/g, ' €')),
    );
  }

  if (lines.length < 2) {
    lines.push(
      'Uporedite bar dve ponude pre potpisivanja: i mala razlika u kamati se oseti na kraju roka.',
    );
  }
  return lines;
}
