import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { MarketInstrumentResponse } from "@/app/(leasewise)/admin/investments/_investments_features/types/Investments";

export interface CompositionItem {
  instrument_id: string;
  allocation_pct: number;
}

interface PortfolioCompositionSectionProps {
  compositions: CompositionItem[];
  instruments: MarketInstrumentResponse[];
  total: number;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onChange: (
    index: number,
    field: "instrument_id" | "allocation_pct",
    value: string | number,
  ) => void;
}

export function PortfolioCompositionSection({
  compositions,
  instruments,
  total,
  onAdd,
  onRemove,
  onChange,
}: PortfolioCompositionSectionProps) {
  const isExactHundred = Math.abs(total - 100) < 0.01;

  return (
    <div className="border-t border-slate-200 pt-4 text-slate-900">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          Kompozicija (Alokacija po instrumentima)
        </span>
        <span
          className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
            isExactHundred
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-amber-50 text-amber-800 border-amber-200"
          }`}
        >
          Ukupno: {total}% {!isExactHundred && "(Mora biti 100%)"}
        </span>
      </div>

      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
        {compositions.map((comp, index) => {
          const availableInstruments = instruments.filter(
            (inst) =>
              inst.id === comp.instrument_id ||
              !compositions.some(
                (c, i) => i !== index && c.instrument_id === inst.id,
              ),
          );

          const selectOptions = [
            { value: "", label: "Izaberi instrument..." },
            ...availableInstruments.map((inst) => ({
              value: inst.id,
              label: `${inst.ticker} - ${inst.name}`,
            })),
          ];

          return (
            <div
              key={index}
              className="flex items-center gap-2 bg-slate-50/70 border border-slate-200 p-2 rounded-xl"
            >
              <Select
                value={comp.instrument_id}
                onChange={(e) =>
                  onChange(index, "instrument_id", e.target.value)
                }
                options={selectOptions}
                className="flex-1 text-sm"
                required
              />
              <Input
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={comp.allocation_pct}
                onChange={(e) =>
                  onChange(
                    index,
                    "allocation_pct",
                    parseFloat(e.target.value) || 0,
                  )
                }
                placeholder="Udeo %"
                className="w-28 text-sm"
                required
              />
              <span className="text-sm font-semibold text-slate-600">%</span>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="p-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-lg text-sm font-bold transition-colors cursor-pointer"
                aria-label="Ukloni instrument"
              >
                ✕
              </button>
            </div>
          );
        })}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onAdd}
          className="w-full mt-2 border-slate-300 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-semibold rounded-xl shadow-2xs transition-colors cursor-pointer"
        >
          + Dodaj Instrument
        </Button>
      </div>
    </div>
  );
}
