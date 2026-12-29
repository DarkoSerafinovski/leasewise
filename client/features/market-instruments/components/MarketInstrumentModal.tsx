import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ASSET_CLASS_LABELS } from "@/lib/format";
import {
  CreateFullInstrumentDto,
  MarketInstrumentResponse,
} from "../types/Investments";

interface MarketInstrumentModalProps {
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  editingInstrument: MarketInstrumentResponse | null;
  error: string | null;
  isSaving: boolean;
  formData: CreateFullInstrumentDto;
  setFormData: React.Dispatch<React.SetStateAction<CreateFullInstrumentDto>>;
}

export default function MarketInstrumentModal({
  onClose,
  onSubmit,
  editingInstrument,
  error,
  isSaving,
  formData,
  setFormData,
}: MarketInstrumentModalProps) {
  const getTitle = () => {
    if (editingInstrument) return "Izmena instrumenta";
    return "Nov instrument";
  };

  return (
    <Modal title={getTitle()} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Input
              label="Oznaka"
              type="text"
              required
              value={formData.ticker}
              onChange={(e) =>
                setFormData({ ...formData, ticker: e.target.value })
              }
              placeholder="npr. VWCE"
            />
          </div>

          <div>
            <Input
              label="Naziv"
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="Vanguard FTSE All-World"
            />
          </div>

          <div>
            <Select
              label="Klasa imovine"
              value={formData.asset_class}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  asset_class: e.target
                    .value as CreateFullInstrumentDto["asset_class"],
                })
              }
              options={Object.entries(ASSET_CLASS_LABELS).map(
                ([value, label]) => ({ value, label }),
              )}
            />
          </div>

          <div>
            <Input
              label="Godišnja naknada (%)"
              type="number"
              step="0.001"
              min="0"
              max="10"
              value={formData.expense_ratio_pct}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  expense_ratio_pct: parseFloat(e.target.value) || 0,
                })
              }
              placeholder="npr. 0.22"
            />
          </div>
        </div>

        <div className="border-t-2 border-foreground pt-4">
          <h3 className="mb-3 text-xl font-extrabold tracking-tight">
            Prinosi i rizik
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Input
                label="Prinos, 5 god. (%)"
                type="number"
                step="0.01"
                value={formData.yields?.avg_yield_5y || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    yields: {
                      ...formData.yields!,
                      avg_yield_5y: parseFloat(e.target.value) || 0,
                    },
                  })
                }
              />
            </div>

            <div>
              <Input
                label="Prinos, 10 god. (%)"
                type="number"
                step="0.01"
                value={formData.yields?.avg_yield_10y || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    yields: {
                      ...formData.yields!,
                      avg_yield_10y: parseFloat(e.target.value) || 0,
                    },
                  })
                }
              />
            </div>

            <div>
              <Input
                label="Prinos, 20 god. (%)"
                type="number"
                step="0.01"
                value={formData.yields?.avg_yield_20y || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    yields: {
                      ...formData.yields!,
                      avg_yield_20y: parseFloat(e.target.value) || 0,
                    },
                  })
                }
              />
            </div>

            <div>
              <Input
                label="Standardna devijacija (%)"
                type="number"
                step="0.01"
                min="0"
                value={formData.yields?.standard_deviation || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    yields: {
                      ...formData.yields!,
                      standard_deviation: parseFloat(e.target.value) || 0,
                    },
                  })
                }
              />
            </div>

            <div>
              <Input
                label="Najgora godina (%)"
                type="number"
                step="0.01"
                max="0"
                value={formData.yields?.worst_year_drawdown || 0}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    yields: {
                      ...formData.yields!,
                      worst_year_drawdown: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                placeholder="npr. -15.5"
              />
            </div>
          </div>
        </div>

        <p className="text-subtle">
          Prinosi su prosečni godišnji, u evrima. Ako instrument nema toliko
          dugu istoriju, računaju se od početka dostupnih podataka.
        </p>

        {error && (
          <p role="alert" className="font-semibold text-danger">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" isLoading={isSaving}>
            Sačuvajte
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Odustanite
          </Button>
        </div>
      </form>
    </Modal>
  );
}
