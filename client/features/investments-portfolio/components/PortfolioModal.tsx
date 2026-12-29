import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { getApiErrorMessage } from "@/lib/api-error";
import {
  CreateInvestmentPortfolioDto,
  InvestmentPortfolioResponse,
} from "../types/Portfolios";
import { MarketInstrumentResponse } from "@/features/market-instruments/types/Investments";
import {
  usePortfolioPreview,
  usePortfolioPreviews,
} from "../hooks/usePortfolios";
import { PORTFOLIO_PRESETS, PortfolioPreset } from "../portfolio-presets";
import { useRiskProfile } from "@/features/investments-profile/hooks/useRiskProfile";
import { formatPercent } from "@/lib/format";
import { fitsRiskProfile, sortByFit } from "../portfolio-fit";
import { FitLabel } from "./FitLabel";
import { PortfolioCompositionSection } from "./PortfolioCompositionSection";

interface PortfolioModalProps {
  onClose: () => void;
  onSubmit: (dto: CreateInvestmentPortfolioDto) => Promise<void>;
  initialData?: InvestmentPortfolioResponse | null;
  instruments: MarketInstrumentResponse[];
}

export function PortfolioModal({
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

  const { data: preview } = usePortfolioPreview(compositions);

  // Predlog se nudi samo ako su svi njegovi instrumenti u katalogu.
  const idByTicker = new Map(instruments.map((i) => [i.ticker, i.id]));
  const toCompositions = (preset: PortfolioPreset) =>
    Object.entries(preset.composition).map(([ticker, allocation]) => ({
      instrument_id: idByTicker.get(ticker) ?? "",
      allocation_pct: allocation,
    }));
  const availablePresets = PORTFOLIO_PRESETS.filter((preset) =>
    Object.keys(preset.composition).every((ticker) => idByTicker.has(ticker)),
  );
  const presetPreviews = usePortfolioPreviews(
    availablePresets.map(toCompositions),
  );
  const { data: riskProfile } = useRiskProfile();
  const maxRiskScore = riskProfile?.risk_tolerance.max_risk_score;
  const presets = sortByFit(
    availablePresets.map((preset, index) => ({
      ...preset,
      riskScore: presetPreviews[index].data?.riskScore,
    })),
    maxRiskScore,
  );

  const handleApplyPreset = (preset: PortfolioPreset) => {
    const isPresetName = PORTFOLIO_PRESETS.some((p) => p.name === name);
    if (!name.trim() || isPresetName) setName(preset.name);
    setCompositions(toCompositions(preset));
    setError(null);
  };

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
      setError(getApiErrorMessage(err, "Portfolio nije sačuvan."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={initialData ? "Izmena portfolija" : "Nov portfolio"}
      onClose={onClose}
    >
      {error && (
        <div className="mb-4 border-2 border-danger p-4 font-semibold text-danger">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Naziv portfolija"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="npr. Dugoročni ETF portfolio"
          required
        />

        {presets.length > 0 && (
          <div>
            <p className="mb-2 text-xl font-extrabold">Krenite od predloga</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {presets.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="cursor-pointer border-2 border-border p-3 text-left transition-colors hover:border-primary"
                >
                  <span className="block font-bold">{preset.name}</span>
                  <span className="mt-0.5 block text-sm text-subtle">
                    {preset.description}
                  </span>
                  <span className="mt-1.5 block text-sm">
                    <FitLabel
                      fits={fitsRiskProfile(preset.riskScore, maxRiskScore)}
                    />
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-subtle">
              Predlog popunjava sastav, a vi možete da ga izmenite. Nije
              investicioni savet.
            </p>
          </div>
        )}

        <PortfolioCompositionSection
          compositions={compositions}
          instruments={instruments}
          total={total}
          onAdd={handleAddComposition}
          onRemove={handleRemoveComposition}
          onChange={handleCompositionChange}
        />

        <p className="text-body" aria-live="polite">
          {preview
            ? `Očekivani prinos: ${formatPercent(preview.expectedAnnualReturnPct)} godišnje, uz rizik (oscilaciju) od ${formatPercent(preview.annualVolatilityPct)}. Za svaki instrument uzima se niži od proseka za 5 i 10 godina.`
            : "Prinos i rizik se prikazuju kada zbir udela bude 100%."}
        </p>

        <div className="flex justify-end gap-3 pt-4 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Otkažite
          </Button>
          <Button type="submit" disabled={loading}>
            {loading
              ? "Čuvanje..."
              : initialData
                ? "Sačuvajte izmene"
                : "Napravite portfolio"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
