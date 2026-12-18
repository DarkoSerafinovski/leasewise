import { Button } from "@/components/ui/Button";
import { InvestmentPortfolioResponse } from "../types/Portfolios";
import { Calculator, Pencil, Power, ChevronDown } from "lucide-react";
import { usePortfolios } from "../hooks/usePortfolios";
import { useEffect } from "react";

interface PortfolioCardProps {
  portfolio: InvestmentPortfolioResponse;
  onEdit: (portfolio: InvestmentPortfolioResponse) => void;
  onToggleActive: (id: string) => void;
  isSimulationMode: boolean;
  onSelectForSimulation: (id: string) => void;
}

export function PortfolioCard({
  portfolio,
  onEdit,
  onToggleActive,
  isSimulationMode,
  onSelectForSimulation,
}: PortfolioCardProps) {
  const { data, fetchReturnProjection } = usePortfolios();

  useEffect(() => {
    fetchReturnProjection(portfolio.id);
  }, []);

  const hasMoreItems = (portfolio.compositions?.length || 0) > 3;

  return (
    <div className="group relative bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between overflow-hidden text-slate-900">
      <div>
        <div className="flex justify-between items-start gap-3 mb-4">
          <h3 className="font-bold text-slate-900 text-base tracking-tight leading-snug group-hover:text-cyan-700 transition-colors">
            {portfolio.name}
          </h3>

          <span
            className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold shrink-0 ${
              portfolio.is_active
                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                : "bg-slate-100 text-slate-600 border border-slate-200"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                portfolio.is_active ? "bg-emerald-600" : "bg-slate-400"
              }`}
            />
            {portfolio.is_active ? "Aktivan" : "Neaktivan"}
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs text-cyan-700 bg-cyan-50 border border-cyan-200/80 px-2.5 py-1 rounded-lg font-semibold">
          <span>
            Prosečan prinos:{" "}
            {data?.expectedAnnualReturn !== null &&
            data?.expectedAnnualReturn !== undefined
              ? `${data?.expectedAnnualReturn}%`
              : "Učitavanje..."}
          </span>
        </div>

        <div className="space-y-3 mb-6 mt-4">
          <div className="flex justify-between items-center text-[11px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-200 pb-2">
            <span>Instrument</span>
            <span>Udeo</span>
          </div>

          <div className="relative">
            <div className="space-y-2 max-h-36 overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-4">
              {portfolio.compositions?.map((comp) => (
                <div
                  key={comp.id}
                  className="group/item flex flex-col gap-1 p-2 rounded-xl bg-slate-50/70 border border-slate-200/80 hover:border-slate-300 transition-colors"
                >
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-800 group-hover/item:text-cyan-700 transition-colors">
                      {comp.instrument?.ticker || "Instrument"}
                    </span>
                    <span className="font-mono font-semibold text-xs text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                      {comp.allocation_pct}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-cyan-600 h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.min(comp.allocation_pct, 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {hasMoreItems && (
              <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-t from-white to-transparent pointer-events-none flex items-end justify-center pb-0.5">
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-2.5 pt-4 border-t border-slate-200">
        {isSimulationMode ? (
          portfolio.is_active ? (
            <Button
              size="sm"
              className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-semibold shadow-2xs transition-colors flex items-center justify-center gap-2 rounded-xl cursor-pointer"
              onClick={() => onSelectForSimulation(portfolio.id)}
            >
              <Calculator className="w-4 h-4" />
              Izaberi za simulaciju
            </Button>
          ) : (
            <div className="w-full text-center py-2 px-3 text-xs text-slate-500 font-medium italic bg-slate-50 rounded-xl border border-dashed border-slate-300">
              Portfolio mora biti aktivan za simulaciju
            </div>
          )
        ) : (
          <>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 font-semibold rounded-xl border-slate-300 bg-white  text-slate-700  transition-colors flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
              onClick={() => onEdit(portfolio)}
            >
              <Pencil className="w-3.5 h-3.5 text-slate-500" />
              Izmeni
            </Button>
            <Button
              variant="primary"
              size="sm"
              className={`flex-1 font-semibold rounded-xl border-slate-300 transition-colors flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer ${
                portfolio.is_active
                  ? "text-emerald-700 hover:bg-emerald-50 hover:border-emerald-200"
                  : "text-emerald-700 hover:bg-emerald-50 hover:border-emerald-200"
              }`}
              onClick={() => onToggleActive(portfolio.id)}
            >
              <Power className="w-3.5 h-3.5" />
              {portfolio.is_active ? "Deaktiviraj" : "Aktiviraj"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
