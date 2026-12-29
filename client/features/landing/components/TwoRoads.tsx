import { Car } from "@/components/public/Car";
import { formatMonths, formatPercent } from "@/lib/format";
import { formatEuros } from "@/features/vehicle-calculator/format";
import type { SelfFundingPreview } from "@/features/vehicle-calculator/types/vehicle-cost";
import type { SimulationPreview } from "../hooks";
import { AnimatedNumber } from "./AnimatedNumber";
import { RangeField } from "./RangeField";
import styles from "../page/landing.module.css";

function describeOutcome(funding: SelfFundingPreview): string {
  const advantage = Math.round(funding.advantageVsCash);
  const comparison =
    advantage === 0
      ? "Uz ovaj prinos oba puta koštaju isto."
      : advantage > 0
        ? `Uz ovaj prinos lizing i ulaganje su povoljniji za ${formatEuros(advantage)}.`
        : `Uz ovaj prinos keš je povoljniji za ${formatEuros(-advantage)}.`;
  const coverage =
    funding.depletedMonth === null
      ? "Uloženi novac pokriva sve rate."
      : `Uloženog novca nestaje u ${funding.depletedMonth}. mesecu, pa sami doplaćujete ${formatEuros(funding.shortfall)}.`;
  return `${comparison} ${coverage}`;
}

/** Keš naspram lizinga sa ulaganjem: jeftiniji put ima auto ispred. */
export function TwoRoads({ preview }: { preview: SimulationPreview }) {
  const { input, setField, result } = preview;
  const cash = result?.options.find(({ key }) => key === "cash");
  const funding = result?.selfFunding;
  const advantage = funding ? Math.round(funding.advantageVsCash) : 0;

  // Razlika od 10% cene auta daje najveći razmak između dva auta.
  const lead = Math.max(-1, Math.min(1, advantage / (input.price * 0.1)));

  const roads = [
    {
      name: "Keš",
      cost: cash?.totalCost ?? null,
      position: 0.5 - lead / 2,
      isCheaper: advantage < 0,
    },
    {
      name: "Lizing i ulaganje",
      cost: cash && funding ? cash.totalCost - advantage : null,
      position: 0.5 + lead / 2,
      isCheaper: advantage > 0,
    },
  ];

  return (
    <section className={styles.roads}>
      <div className={styles.inner}>
        <div className={styles.roadsHead}>
          <h2>Platiti odmah ili uložiti taj novac?</h2>
          <RangeField
            label="Godišnji prinos ulaganja"
            value={input.investmentReturnPct}
            display={formatPercent(input.investmentReturnPct)}
            min={0}
            max={15}
            step={0.5}
            onChange={(value) => setField("investmentReturnPct", value)}
          />
        </div>

        {roads.map(({ name, cost, position, isCheaper }) => (
          <div key={name} className={styles.road}>
            <div className={styles.sign} data-cheaper={isCheaper}>
              <h3>{name}</h3>
              <p>
                <AnimatedNumber value={cost} format={formatEuros} />
              </p>
            </div>
            <div className={styles.lane}>
              <div
                className={styles.laneCar}
                style={{ "--position": position } as React.CSSProperties}
              >
                <Car wheelAngle={position * 1440} />
              </div>
            </div>
          </div>
        ))}

        <p className={styles.verdict} aria-live="polite">
          {funding && describeOutcome(funding)}
        </p>
        <p className={styles.note}>
          Ukupan trošak za {formatMonths(input.months)}, umanjen za vrednost
          auta koji vam ostaje. Uračunati su porez na zaradu i provizija na
          ulaganja. Prinos je ovde svakog meseca isti, a na tržištu nije. Zato
          prava simulacija računa i loše ishode.
        </p>
      </div>
    </section>
  );
}
