import type { ReactNode } from "react";
import { formatMoney } from "@/lib/format";
import styles from "./report.module.css";

const money = (value: number) => formatMoney(Math.round(value));

export interface Holdings {
  label: string;
  /** `null` kada se vozilo vraća lizing kući. */
  vehicle: number | null;
  cash: number;
  /** Izabrano finansiranje je u boji brenda, ostalo je sivo. */
  isHighlighted: boolean;
}

export const getTotal = ({ vehicle, cash }: Holdings) => (vehicle ?? 0) + cash;

/** Vozilo i novac kao jedna traka, uz ukupan iznos. */
export function HoldingsBar({
  holdings,
  highest,
  subtitle,
  children,
}: {
  holdings: Holdings;
  /** Najveći ukupan iznos na spisku; njegova traka je cele širine. */
  highest: number;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  const { label, vehicle, cash, isHighlighted } = holdings;
  const total = getTotal(holdings);
  const color = isHighlighted ? "var(--primary)" : "var(--border-strong)";
  const parts = [
    { name: "Vozilo", value: vehicle ?? 0 },
    { name: "Novac", value: cash },
  ];

  return (
    <li style={{ "--series": color } as React.CSSProperties}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-lg font-bold">
          {label}
          {subtitle && (
            <span className="ml-3 font-normal text-subtle">{subtitle}</span>
          )}
        </h3>
        <p className="text-4xl font-extrabold tracking-tight">{money(total)}</p>
      </div>
      <div
        aria-hidden="true"
        className={`mt-2 ${styles.stack}`}
        style={{ width: `${(Math.max(total, 0) / highest) * 100}%` }}
      >
        {parts
          .filter(({ value }) => value > 0)
          .map(({ name, value }) => (
            <div key={name} data-part={name} style={{ flexGrow: value }} />
          ))}
      </div>
      <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-1">
        {parts.map(({ name, value }) => (
          <div key={name} className="flex items-center gap-2">
            <dt className="flex items-center gap-2 text-subtle">
              <span
                aria-hidden="true"
                className={styles.key}
                data-part={name}
              />
              {name}
            </dt>
            <dd className="font-semibold">
              {name === "Vozilo" && vehicle === null
                ? "vraćate ga"
                : money(value)}
            </dd>
          </div>
        ))}
      </dl>
      {children}
    </li>
  );
}
