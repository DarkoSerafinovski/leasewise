import Link from "next/link";
import { Panel } from "@/components/ui/Panel";
import dashboard from "@/features/dashboard/components/dashboard.module.css";
import type { IndexRate } from "@/features/index-rates/hooks/useIndexRates";
import { formatDate, formatPercent } from "@/lib/format";

const describeSource = ({ source_period, last_updated }: IndexRate) =>
  source_period
    ? `Prosek ECB-a za ${source_period.split("-").reverse().join("/")}`
    : `Uneto ručno ${formatDate(last_updated)}`;

/** Stope od kojih zavise promenljive rate. „Fiksna stopa“ je uvek nula. */
export function RatesPanel({ rates }: { rates: IndexRate[] }) {
  const shown = rates.filter(({ current_value }) => Number(current_value));
  return (
    <Panel title="Promenljive kamate" className="flex flex-col">
      <p className="mt-1 text-subtle">
        EURIBOR se sam osvežava jednom mesečno.
      </p>
      <dl className="mt-5">
        {shown.map((rate) => (
          <div
            key={rate.id}
            className="flex items-center justify-between gap-4 border-t border-border py-3"
          >
            <dt>
              <strong className="block">{rate.name}</strong>
              <span className="text-subtle">{describeSource(rate)}</span>
            </dt>
            <dd className="text-2xl font-extrabold tracking-tight tabular-nums">
              {formatPercent(rate.current_value)}
            </dd>
          </div>
        ))}
      </dl>
      <Link href="/admin/index-rates" className={`mt-auto ${dashboard.link}`}>
        Uredite stope
      </Link>
    </Panel>
  );
}
