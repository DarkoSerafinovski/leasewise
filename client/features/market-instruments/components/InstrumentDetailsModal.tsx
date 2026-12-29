import { Modal } from "@/components/ui/Modal";
import { formatAssetClass, formatPercent } from "@/lib/format";
import type { MarketInstrumentResponse } from "../types/Investments";

interface InstrumentDetailsModalProps {
  instrument: MarketInstrumentResponse;
  onClose: () => void;
}

export function InstrumentDetailsModal({
  instrument,
  onClose,
}: InstrumentDetailsModalProps) {
  const { yields } = instrument;
  const rows: [label: string, value: string][] = [
    ["Oznaka", instrument.ticker],
    ["Klasa", formatAssetClass(instrument.asset_class)],
    ["Godišnja naknada", formatPercent(instrument.expense_ratio_pct)],
    ["Prinos, 5 godina", formatPercent(yields?.avg_yield_5y)],
    ["Prinos, 10 godina", formatPercent(yields?.avg_yield_10y)],
    ["Prinos, 20 godina", formatPercent(yields?.avg_yield_20y)],
    [
      "Rizik (standardna devijacija)",
      formatPercent(yields?.standard_deviation),
    ],
    ["Najgora godina", formatPercent(yields?.worst_year_drawdown)],
  ];

  return (
    <Modal title={instrument.name} onClose={onClose}>
      <dl className="border-t-2 border-foreground">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex flex-wrap justify-between gap-x-6 border-b border-border py-2.5"
          >
            <dt className="text-subtle">{label}</dt>
            <dd className="font-bold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-subtle">
        Prinosi su prosečni godišnji, u evrima. Ako instrument nema toliko dugu
        istoriju, računaju se od početka dostupnih podataka.
      </p>
    </Modal>
  );
}
