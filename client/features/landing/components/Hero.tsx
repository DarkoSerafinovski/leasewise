import Link from "next/link";
import { Car } from "@/components/public/Car";
import { formatMonths, formatPercent } from "@/lib/format";
import { formatEuros } from "@/features/vehicle-calculator/format";
import type { SimulationPreview } from "../hooks";
import { MODES, type CarPart } from "../modes";
import { AnimatedNumber } from "./AnimatedNumber";
import { RangeField } from "./RangeField";
import styles from "../page/landing.module.css";

/** Linije od natpisa do delova auta, u koordinatama crteža. */
const LEADS = [
  { path: "M167 -50 V160", dot: [167, 164] },
  { path: "M500 -50 V34", dot: [500, 34] },
  { path: "M833 -50 V130", dot: [833, 134] },
  { path: "M167 390 V348 H226 V258", dot: [226, 254] },
  { path: "M500 390 V226", dot: [500, 226] },
  { path: "M833 390 V348 H936 V232", dot: [936, 228] },
];

const EMPTY_PARTS: null[] = [null, null, null];

function Parts({ parts }: { parts: (CarPart | null)[] }) {
  return (
    <dl className={styles.parts}>
      {parts.map((part, i) => (
        <div key={i}>
          <dt>{part?.label ?? "\u00a0"}</dt>
          <dd>
            {part && <AnimatedNumber value={part.value} format={part.format} />}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Hero({ preview }: { preview: SimulationPreview }) {
  const { mode, setMode, input, setField, result, isError } = preview;
  const modeIndex = MODES.findIndex(({ key }) => key === mode);
  const current = MODES[modeIndex];
  const view = result ? current.view(result, input.investmentReturnPct) : null;

  // Svaka promena unosa pomeri auto za deo kruga, a nova simulacija za ceo.
  const wheelAngle =
    input.price / 40 +
    input.months * 8 +
    input.investmentReturnPct * 45 +
    input.downPaymentPct * 12 +
    input.annualKm / 60 +
    modeIndex * 360;

  return (
    <section className={styles.hero}>
      <div className={styles.heroHead}>
        <h1>Isprobajte kupovinu auta pre nego što platite.</h1>
        <div className={styles.figureBox} aria-live="polite">
          {isError && !view ? (
            <p>Obračun trenutno nije dostupan. Pokušajte ponovo kasnije.</p>
          ) : (
            <>
              <p className={styles.figure}>
                <AnimatedNumber
                  value={view?.figure ?? null}
                  format={formatEuros}
                />
              </p>
              <p>{view?.figureText ?? "Računamo..."}</p>
            </>
          )}
        </div>
      </div>

      <fieldset className={styles.modes}>
        <legend className="sr-only">Izaberite simulaciju</legend>
        {MODES.map(({ key, name, question }) => (
          <label key={key} className={styles.mode}>
            <input
              type="radio"
              name="simulation-mode"
              className="sr-only"
              checked={mode === key}
              onChange={() => setMode(key)}
            />
            <strong>{name}</strong>
            <span>{question}</span>
          </label>
        ))}
      </fieldset>

      <div className={styles.stage}>
        <Parts parts={view?.parts.slice(0, 3) ?? EMPTY_PARTS} />
        <Car
          wheelAngle={wheelAngle}
          viewBox="0 -50 1000 440"
          className={styles.stageCar}
        >
          <g key={mode} className={styles.leads}>
            {LEADS.map(({ path, dot: [x, y] }) => (
              <g key={path}>
                <path d={path} pathLength={1} />
                <circle cx={x} cy={y} r={7} />
              </g>
            ))}
          </g>
        </Car>
        <Parts parts={view?.parts.slice(3) ?? EMPTY_PARTS} />
      </div>

      <div className={styles.controls}>
        <RangeField
          label="Cena vozila"
          value={input.price}
          display={formatEuros(input.price)}
          min={5_000}
          max={80_000}
          step={500}
          onChange={(value) => setField("price", value)}
        />
        <RangeField
          label={mode === "cost" ? "Vozite ga" : "Rok otplate"}
          value={input.months}
          display={formatMonths(input.months)}
          min={12}
          max={84}
          step={12}
          onChange={(value) => setField("months", value)}
        />
        {mode === "self_funding" && (
          <RangeField
            label="Godišnji prinos"
            value={input.investmentReturnPct}
            display={formatPercent(input.investmentReturnPct)}
            min={0}
            max={15}
            step={0.5}
            onChange={(value) => setField("investmentReturnPct", value)}
          />
        )}
        {mode === "financed" && (
          <RangeField
            label="Učešće"
            value={input.downPaymentPct}
            display={formatPercent(input.downPaymentPct)}
            min={0}
            max={60}
            step={5}
            onChange={(value) => setField("downPaymentPct", value)}
          />
        )}
        {mode === "cost" && (
          <RangeField
            label="Godišnje vozite"
            value={input.annualKm}
            display={`${input.annualKm.toLocaleString("sr-RS")} km`}
            min={5_000}
            max={50_000}
            step={1_000}
            onChange={(value) => setField("annualKm", value)}
          />
        )}
        <Link
          href={current.action.href}
          prefetch={false}
          className={styles.button}
        >
          {current.action.label}
        </Link>
      </div>
    </section>
  );
}
