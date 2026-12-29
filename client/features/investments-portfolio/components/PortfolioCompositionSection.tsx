import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { formatAssetClass } from "@/lib/format";
import { MarketInstrumentResponse } from "@/features/market-instruments/types/Investments";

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
    <div className="border-t border-border pt-4 text-foreground">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
        <span className="text-xl font-extrabold">Sastav</span>
        <span
          className={`border px-2.5 py-1 font-bold ${
            isExactHundred
              ? "bg-success-soft text-success border-success-border"
              : "bg-warning-soft text-warning border-warning-border"
          }`}
        >
          Ukupno {total}%{!isExactHundred && ", treba 100%"}
        </span>
      </div>

      <div className="space-y-2.5">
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
              group: formatAssetClass(inst.asset_class),
            })),
          ];

          return (
            <div
              key={index}
              className="flex items-center gap-2 bg-muted/70 border border-border p-2 rounded-xl"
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
              <span className="text-sm font-semibold text-subtle">%</span>
              <button
                type="button"
                onClick={() => onRemove(index)}
                className="p-2 text-danger hover:text-danger hover:bg-danger-soft border border-transparent hover:border-danger-border rounded-lg text-sm font-bold transition-colors cursor-pointer"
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
          className="w-full mt-2 border-input bg-card hover:bg-muted text-body hover:text-foreground font-semibold rounded-xl transition-colors cursor-pointer"
        >
          Dodajte instrument
        </Button>
      </div>
    </div>
  );
}
