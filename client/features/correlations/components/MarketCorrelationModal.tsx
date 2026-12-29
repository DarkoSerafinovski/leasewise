import React from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  CreateCorrelationDto,
  MarketCorrelationResponse,
} from "../types/Correlations";
import { MarketInstrumentResponse } from "@/features/market-instruments/types/Investments";

interface MarketCorrelationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  editingCorrelation: MarketCorrelationResponse | null;
  formData: CreateCorrelationDto;
  setFormData: React.Dispatch<React.SetStateAction<CreateCorrelationDto>>;
  instruments: MarketInstrumentResponse[];
  error: string | null;
}

export function MarketCorrelationModal({
  isOpen,
  onClose,
  onSubmit,
  editingCorrelation,
  formData,
  setFormData,
  instruments,
  error,
}: MarketCorrelationModalProps) {
  if (!isOpen) return null;

  const instrumentOptions = instruments.map((inst) => ({
    value: inst.id,
    label: `${inst.ticker} - ${inst.name}`,
  }));

  // Filtriramo opcije za Instrument A (isključujemo ono što je izabrano kao Instrument B)
  const optionsForA = instrumentOptions.filter(
    (opt) => opt.value !== formData.instrument_b_id,
  );

  // Filtriramo opcije za Instrument B (isključujemo ono što je izabrano kao Instrument A)
  const optionsForB = instrumentOptions.filter(
    (opt) => opt.value !== formData.instrument_a_id,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4">
      <div className="w-full max-w-md rounded-2xl bg-card p-6 shadow-xl">
        <h2 className="text-xl font-bold text-foreground mb-4">
          {editingCorrelation ? "Izmena koeficijenta" : "Nova korelacija"}
        </h2>

        <form onSubmit={onSubmit} className="space-y-4">
          {!editingCorrelation && (
            <>
              <Select
                label="Instrument A"
                required
                value={formData.instrument_a_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    instrument_a_id: e.target.value,
                  })
                }
                options={[
                  { value: "", label: "Izaberi instrument A..." },
                  ...optionsForA,
                ]}
              />

              <Select
                label="Instrument B"
                required
                value={formData.instrument_b_id}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    instrument_b_id: e.target.value,
                  })
                }
                options={[
                  { value: "", label: "Izaberi instrument B..." },
                  ...optionsForB,
                ]}
              />
            </>
          )}

          <Input
            label="Koeficijent (-1.00 do 1.00)"
            type="number"
            step="0.01"
            min="-1"
            max="1"
            required
            value={formData.correlation_coefficient}
            onChange={(e) =>
              setFormData({
                ...formData,
                correlation_coefficient: parseFloat(e.target.value) || 0,
              })
            }
            placeholder="npr. 0.85"
          />

          {error && (
            <p className="text-sm font-semibold text-danger">{error}</p>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Otkaži
            </Button>
            <Button type="submit">
              {editingCorrelation ? "Sačuvaj izmene" : "Kreiraj"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
