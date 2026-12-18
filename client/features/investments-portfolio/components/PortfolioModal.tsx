import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  CreateInvestmentPortfolioDto,
  InvestmentPortfolioResponse,
} from "../types/Portfolios";
import { MarketInstrumentResponse } from "@/app/(leasewise)/admin/investments/_investments_features/types/Investments";
import { PortfolioCompositionSection } from "./PortfolioCompositionSection";

interface PortfolioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (dto: CreateInvestmentPortfolioDto) => Promise<void>;
  initialData?: InvestmentPortfolioResponse | null;
  instruments: MarketInstrumentResponse[];
}

export function PortfolioModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  instruments,
}: PortfolioModalProps) {
  const [name, setName] = useState(() => initialData?.name || "");

  const [compositions, setCompositions] = useState<
    Array<{ instrument_id: string; allocation_pct: number }>
  >(
    () =>
      initialData?.compositions?.map((c) => ({
        instrument_id: c.instrument_id,
        allocation_pct: Number(c.allocation_pct),
      })) || [],
  );

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const total = compositions.reduce(
    (sum, item) => sum + Number(item.allocation_pct || 0),
    0,
  );

  const handleAddComposition = () => {
    setCompositions([
      ...compositions,
      { instrument_id: "", allocation_pct: 0 },
    ]);
  };

  const handleRemoveComposition = (index: number) => {
    setCompositions(compositions.filter((_, i) => i !== index));
  };

  const handleCompositionChange = (
    index: number,
    field: "instrument_id" | "allocation_pct",
    value: string | number,
  ) => {
    const updated = [...compositions];
    updated[index] = { ...updated[index], [field]: value };
    setCompositions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (Math.abs(total - 100) > 0.01) {
      setError(
        `Ukupan udeo svih instrumenata mora biti tačno 100% (Trenutno je ${total}%)`,
      );
      return;
    }

    if (!name.trim()) {
      setError("Naziv portfolija je obavezan.");
      return;
    }

    try {
      setLoading(true);
      await onSubmit({
        name,
        compositions,
      });
      onClose();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Došlo je do greške prilikom čuvanja portfolija.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto text-slate-900">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full p-6 border border-slate-200">
        <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-3.5">
          <h2 className="text-lg font-bold text-slate-900">
            {initialData ? "Izmeni Portfolio" : "Kreiraj Novi Portfolio"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg px-2 py-0.5 font-bold text-xl leading-none transition-colors cursor-pointer"
          >
            &times;
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm font-medium rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Naziv Portfolija
              </label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="npr. Dugoročni ETF portfolio"
                required
              />
            </div>
          </div>

          <PortfolioCompositionSection
            compositions={compositions}
            instruments={instruments}
            total={total}
            onAdd={handleAddComposition}
            onRemove={handleRemoveComposition}
            onChange={handleCompositionChange}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="border-slate-300 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-semibold rounded-xl cursor-pointer"
            >
              Otkaži
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-xl shadow-xs cursor-pointer"
            >
              {loading
                ? "Čuvanje..."
                : initialData
                  ? "Sačuvaj izmene"
                  : "Kreiraj portfolio"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
