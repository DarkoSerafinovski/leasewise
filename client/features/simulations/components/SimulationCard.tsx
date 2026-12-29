import Link from "next/link";
import {
  fromSavedSimulation,
  getCashAdvantage,
} from "@/features/simulation-result/components/report/report-data";
import { SimulationItemResponse } from "@/features/simulation-result/types/Simulation";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatDate, formatMonths, formatPercent } from "@/lib/format";

export function SimulationCard({ item }: { item: SimulationItemResponse }) {
  const advantage = Math.round(getCashAdvantage(fromSavedSimulation(item)));
  const isBetter = advantage >= 0;

  const details = [
    ["Cena", formatEuros(Number(item.result.assetPrice))],
    ["Rata", formatEuros(Number(item.result.monthlyPayment))],
    ["Učešće", formatPercent(item.down_payment_pct)],
    ["Rok", formatMonths(item.loanTermMonths)],
  ];

  return (
    <Link
      href={`/simulations/${item.id}`}
      className="flex flex-col border-2 border-border bg-card p-5 transition-colors hover:border-primary sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-subtle">
        <p>
          {item.simulationType === "financed"
            ? "Kredit ili lizing"
            : "Self-funding"}
        </p>
        <p>{formatDate(item.createdAt)}</p>
      </div>
      <h2 className="mt-1 text-xl leading-snug font-bold">{item.asset.name}</h2>

      <p
        className={`mt-5 text-4xl leading-none font-extrabold tracking-tight ${
          isBetter ? "text-success" : "text-danger"
        }`}
      >
        {formatEuros(Math.abs(advantage))}
      </p>
      <p className="mt-1.5 font-semibold">
        {isBetter ? "bolje od keša" : "lošije od keša"}
      </p>

      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-4">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-subtle">{label}</dt>
            <dd className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </Link>
  );
}
