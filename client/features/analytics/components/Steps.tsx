import { formatNumber } from "@/lib/format";
import type { Step } from "../types";
import styles from "./analytics.module.css";

const LABELS: Record<string, string> = {
  view: "Otvorili su stranu",
  calculation: "Menjali su cenu, učešće ili rok",
  contact: "Kliknuli su na kontakt",
  customers: "Novi kupci",
  views: "Otvorene ponude",
  simulations: "Sačuvane simulacije",
  inquiries: "Poslati upiti",
  won: "Dogovoreni upiti",
};

/** Isti broj za prethodni period, bez procenata: na malim brojevima varaju. */
export function Steps({ steps }: { steps: Step[] }) {
  const highest = Math.max(...steps.map(({ now }) => now), 1);
  return (
    <dl className="border-t-2 border-foreground">
      {steps.map(({ key, now, before }) => (
        <div
          key={key}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 border-b border-border py-4 md:grid-cols-[16rem_minmax(0,1fr)_10rem]"
        >
          <dt className="text-lg font-bold">{LABELS[key]}</dt>
          <dd className="contents">
            <span
              aria-hidden="true"
              className="order-last col-span-2 md:order-none md:col-span-1"
            >
              <span
                className={`block ${styles.step}`}
                style={{ width: `${(now / highest) * 100}%` }}
              />
            </span>
            <span className="text-right">
              <span className="block text-3xl leading-none font-extrabold tracking-tight tabular-nums">
                {formatNumber(now)}
              </span>
              {before !== null && (
                <span className="text-subtle">
                  pre toga {formatNumber(before)}
                </span>
              )}
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
