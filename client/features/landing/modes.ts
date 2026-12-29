import { formatPercent } from "@/lib/format";
import { formatEuros } from "@/features/vehicle-calculator/format";
import type {
  SelfFundingPreview,
  VehicleCostResult,
} from "@/features/vehicle-calculator/types/vehicle-cost";
import type { SimulationMode } from "./hooks";

export interface CarPart {
  label: string;
  value: number;
  format: (value: number) => string;
}

export interface ModeView {
  figure: number;
  figureText: string;
  /** Redom: rezervoar, krov, motor, točak, prag, prednji deo. */
  parts: CarPart[];
}

interface ModeDefinition {
  key: SimulationMode;
  name: string;
  question: string;
  action: { label: string; href: string };
  view: (result: VehicleCostResult, returnPct: number) => ModeView | null;
}

const euros = (label: string, value: number): CarPart => ({
  label,
  value,
  format: formatEuros,
});
const percent = (label: string, value: number): CarPart => ({
  label,
  value,
  format: formatPercent,
});

const SIMULATE = { label: "Izaberite vozilo", href: "/assets" };

/** Ko plaća rate i koliko je ceo put skuplji ili jeftiniji od keša. */
function describeSelfFunding({
  advantageVsCash,
  depletedMonth,
}: SelfFundingPreview): string {
  const payer =
    depletedMonth === null
      ? "ostaje uloženo i plaća vam rate"
      : `ostaje uloženo i plaća rate do ${depletedMonth}. meseca`;
  const difference = formatEuros(Math.abs(advantageVsCash));
  return advantageVsCash >= 0
    ? `${payer}. Na kraju ste ${difference} u plusu u odnosu na keš.`
    : `${payer}. To vas košta ${difference} više od keša.`;
}

/** Nova vrsta simulacije na početnoj dodaje se kao nova stavka ovde. */
export const MODES: ModeDefinition[] = [
  {
    key: "self_funding",
    name: "Self-funding",
    question: "Može li uloženi novac da plaća rate?",
    action: SIMULATE,
    view: ({ selfFunding, options }, returnPct) => {
      const lease = options.find(({ key }) => key === "financial_lease");
      if (!selfFunding || !lease) return null;
      const { shortfall } = selfFunding;
      return {
        figure: selfFunding.financedAmount,
        figureText: describeSelfFunding(selfFunding),
        parts: [
          euros("Plaćate odmah", lease.upfront),
          euros("Zarada posle poreza", selfFunding.portfolioEarnings),
          percent("Godišnji prinos", returnPct),
          euros("Rata", lease.monthlyPayment),
          euros("Kamata", selfFunding.totalInterest),
          shortfall > 0
            ? euros("Doplaćujete", shortfall)
            : euros("Ostane vam na kraju", selfFunding.finalPortfolioValue),
        ],
      };
    },
  },
  {
    key: "financed",
    name: "Kredit ili lizing",
    question: "Kolika je rata i koliko ukupno plaćate?",
    action: SIMULATE,
    view: ({ selfFunding, options, assumptions }) => {
      const lease = options.find(({ key }) => key === "financial_lease");
      if (!selfFunding || !lease) return null;
      return {
        figure: lease.monthlyPayment,
        figureText: "mesečna rata finansijskog lizinga",
        parts: [
          euros("Plaćate odmah", lease.upfront),
          euros("Finansirate", selfFunding.financedAmount),
          percent("Godišnja kamata", assumptions.financialLeaseRatePct),
          euros("Rata", lease.monthlyPayment),
          euros("Ukupna kamata", selfFunding.totalInterest),
          euros("Auto na kraju vredi", lease.residualValue),
        ],
      };
    },
  },
  {
    key: "cost",
    name: "Trošak vožnje",
    question: "Koliko auto košta kada ga već imate?",
    action: { label: "Otvorite kalkulator", href: "/kalkulator" },
    view: ({ monthlyBreakdown, options }) => {
      const cash = options.find(({ key }) => key === "cash");
      if (!cash) return null;
      return {
        figure: cash.costPerMonth,
        figureText: "mesečno, sa svim troškovima",
        parts: [
          euros("Gorivo", monthlyBreakdown.energy),
          euros("Kasko", monthlyBreakdown.kasko),
          euros("Servisi", monthlyBreakdown.maintenance),
          euros("Gume", monthlyBreakdown.tires),
          euros("Pad vrednosti", monthlyBreakdown.depreciation),
          euros("Registracija", monthlyBreakdown.registration),
        ],
      };
    },
  },
];
