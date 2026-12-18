import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  CreateFullInstrumentDto,
  MarketInstrumentResponse,
} from "../types/Investments";

interface MarketInstrumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  editingInstrument: MarketInstrumentResponse | null;
  isViewMode?: boolean;
  formData: CreateFullInstrumentDto;
  setFormData: React.Dispatch<React.SetStateAction<CreateFullInstrumentDto>>;
}

export default function MarketInstrumentModal({
  isOpen,
  onClose,
  onSubmit,
  editingInstrument,
  isViewMode = false,
  formData,
  setFormData,
}: MarketInstrumentModalProps) {
  if (!isOpen) return null;

  const getTitle = () => {
    if (isViewMode) return "Detalji Instrumenta";
    if (editingInstrument) return "Izmeni Instrument";
    return "Novi Tržišni Instrument";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4 text-slate-900">
      <div className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold text-slate-900 mb-4">{getTitle()}</h2>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Input
                label="Ticker"
                type="text"
                required
                disabled={isViewMode}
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
                disabled={isViewMode}
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Vanguard FTSE All-World"
              />
            </div>

            <div>
              <Select
                label="Klasa Imovine"
                value={formData.asset_class}
                disabled={isViewMode}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    asset_class: e.target
                      .value as CreateFullInstrumentDto["asset_class"],
                  })
                }
                options={[
                  { label: "Equity (Akcije)", value: "EQUITY" },
                  { label: "Fixed Income (Obveznice)", value: "FIXED_INCOME" },
                  { label: "Commodity (Sirovine)", value: "COMMODITY" },
                  { label: "Cash (Keš)", value: "CASH" },
                  { label: "Crypto (Kripto)", value: "CRYPTO" },
                ]}
              />
            </div>

            <div>
              <Input
                label="Expense Ratio (%)"
                type="number"
                step="0.001"
                min="0"
                max="10"
                disabled={isViewMode}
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

          <div className="border-t border-slate-200 pt-4 mt-4">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Statistika Prinosa (Yields & Risk)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Input
                  label="5Y Prinos (%)"
                  type="number"
                  step="0.01"
                  disabled={isViewMode}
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
                  label="10Y Prinos (%)"
                  type="number"
                  step="0.01"
                  disabled={isViewMode}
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
                  label="20Y Prinos (%)"
                  type="number"
                  step="0.01"
                  disabled={isViewMode}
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
                  label="Standardna Devijacija (%)"
                  type="number"
                  step="0.01"
                  min="0"
                  disabled={isViewMode}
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
                  label="Najveći Pad (Drawdown %)"
                  type="number"
                  step="0.01"
                  max="0"
                  disabled={isViewMode}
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

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border-slate-300 font-semibold"
            >
              {isViewMode ? "Zatvori" : "Otkaži"}
            </Button>
            {!isViewMode && (
              <Button
                type="submit"
                className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold shadow-xs"
              >
                {editingInstrument ? "Sačuvaj Izmene" : "Kreiraj Instrument"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
