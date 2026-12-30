"use client";

import { useState, type PointerEvent } from "react";
import { formatMoney } from "@/lib/format";
import styles from "./TimeChart.module.css";

export interface TimeSeries {
  label: string;
  /** CSS boja, npr. `var(--primary)`. */
  color: string;
  /** Vrednost za svaki mesec, od početka (0) do kraja roka. */
  values: number[];
  /** Popunjena površina do nule; kasnije serije se crtaju preko ranijih. */
  isArea?: boolean;
}

interface ReadoutRow {
  label: string;
  value: number;
  /** Izostavlja se kada podatak nije nacrtan. */
  color?: string;
}

interface TimeChartProps {
  title: string;
  series: TimeSeries[];
  /** Redovi iznad grafikona; bez njih se prikazuju same serije. */
  readout?: (month: number) => ReadoutRow[];
  /** Mesec izabran na početku; bez njega je to kraj roka. */
  initialMonth?: number;
  /** Natpis ispod ose, kada meseci ne kreću od početka otplate. */
  axisLabel?: string;
  /** Bez njega su vrednosti novac. */
  formatValue?: (value: number) => string;
}

/** Korak ose: 1, 2, 2,5 ili 5 puta stepen broja 10. */
function getStep(range: number): number {
  const rough = range / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  const factor = [1, 2, 2.5, 5, 10].find((f) => f * power >= rough) ?? 10;
  return factor * power;
}

function getScale(series: TimeSeries[]) {
  const values = series.flatMap((item) => item.values);
  const highest = Math.max(...values, 1);
  const lowest = Math.min(...values, 0);
  const step = getStep(highest - lowest);
  const max = Math.ceil(highest / step) * step;
  const min = Math.floor(lowest / step) * step;
  const ticks = Array.from(
    { length: Math.round((max - min) / step) + 1 },
    (_, index) => min + index * step,
  );
  return { ticks, toY: (value: number) => ((max - value) / (max - min)) * 100 };
}

const describeMonth = (month: number, last: number) =>
  month === 0
    ? "Na početku"
    : month === last
      ? `Na kraju, ${month}. mesec`
      : `${month}. mesec`;

/** Iznosi kroz vreme; mesec se bira mišem, prstom ili strelicama. */
export function TimeChart({
  title,
  series,
  readout,
  initialMonth,
  axisLabel = "meseci od početka otplate",
  formatValue,
}: TimeChartProps) {
  const formatAxis = formatValue ?? formatMoney;
  const format =
    formatValue ?? ((value: number) => formatMoney(Math.round(value)));
  const last = series[0].values.length - 1;
  const [month, setMonth] = useState(initialMonth ?? last);
  const { ticks, toY } = getScale(series);
  const toX = (value: number) => (value / last) * 100;
  const zero = toY(0);

  const rows: ReadoutRow[] = readout
    ? readout(month)
    : series.map(({ label, color, values }) => ({
        label,
        color,
        value: values[month],
      }));
  const yearStep = last > 60 ? 24 : 12;
  const monthTicks = Array.from(
    { length: Math.floor(last / yearStep) + 1 },
    (_, index) => index * yearStep,
  );

  const followPointer = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;
    setMonth(Math.min(Math.max(Math.round(share * last), 0), last));
  };

  return (
    <figure>
      <figcaption>
        <h3 className="text-lg font-bold">{title}</h3>
        <p className="mt-1 text-subtle">{describeMonth(month, last)}</p>
      </figcaption>
      <dl className="mt-3 flex flex-wrap gap-x-10 gap-y-3">
        {rows.map(({ label, color, value }) => (
          <div key={label}>
            <dt className="flex items-center gap-2 text-subtle">
              {color && (
                <span
                  aria-hidden="true"
                  className="h-3 w-3 shrink-0"
                  style={{ background: color }}
                />
              )}
              {label}
            </dt>
            <dd className="text-2xl font-extrabold tracking-tight tabular-nums">
              {format(value)}
            </dd>
          </div>
        ))}
      </dl>

      <div className={styles.chart}>
        <div className={styles.scale} aria-hidden="true">
          {ticks.map((tick) => (
            <span key={tick} style={{ top: `${toY(tick)}%` }}>
              {formatAxis(tick)}
            </span>
          ))}
        </div>
        <div className={styles.plot} onPointerMove={followPointer}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            {ticks.map((tick) => (
              <line
                key={tick}
                x2={100}
                y1={toY(tick)}
                y2={toY(tick)}
                className={tick === 0 ? styles.axis : styles.grid}
              />
            ))}
            {series.map(({ label, color, values, isArea }) => {
              const points = values
                .map((value, index) => `${toX(index)},${toY(value)}`)
                .join(" ");
              return isArea ? (
                <polygon
                  key={label}
                  points={`0,${zero} ${points} 100,${zero}`}
                  fill={color}
                />
              ) : (
                <polyline
                  key={label}
                  points={points}
                  stroke={color}
                  className={styles.line}
                />
              );
            })}
          </svg>
          <div className={styles.cursor} style={{ left: `${toX(month)}%` }}>
            {series
              .filter(({ isArea }) => !isArea)
              .map(({ label, color, values }) => (
                <span
                  key={label}
                  style={{ top: `${toY(values[month])}%`, background: color }}
                />
              ))}
          </div>
          <input
            type="range"
            min={0}
            max={last}
            value={month}
            aria-label={`${title}: izaberite mesec`}
            aria-valuetext={[
              describeMonth(month, last),
              ...rows.map(({ label, value }) => `${label} ${format(value)}`),
            ].join(", ")}
            onChange={(event) => setMonth(Number(event.target.value))}
          />
        </div>
        <div className={styles.months} aria-hidden="true">
          {monthTicks.map((tick) => (
            <span key={tick} style={{ left: `${toX(tick)}%` }}>
              {tick}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-1 text-right text-sm text-subtle">{axisLabel}</p>
    </figure>
  );
}
