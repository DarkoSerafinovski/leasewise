import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useSimulation } from "../hooks/useSimulation";
import { CreateSimulationDto, SimulationTypeEnum } from "../types/Simulation";

interface SimulationModalProps {
  isOpen: boolean;
  onClose: () => void;
  assetId: string | null;
  financeId: string | null;
  portfolioId: string | null;
}

export const SimulationModal: React.FC<SimulationModalProps> = ({
  isOpen,
  onClose,
  assetId,
  financeId,
  portfolioId,
}) => {
  const router = useRouter();
  const { runFinancedSimulation, runSelfFundingSimulation, loading, error } =
    useSimulation();

  const [formValues, setFormValues] = useState({
    downPaymentPercentage: 10,
    loanTermMonths: 120,
    simulationType: SimulationTypeEnum.FINANCED,
    bufferMonths: 2,
  });

  const [useSelfFunding, setUseSelfFunding] = useState<boolean>(false);

  const handleSelfFundingToggle = (checked: boolean) => {
    setUseSelfFunding(checked);
    setFormValues((prev) => ({
      ...prev,
      simulationType: checked
        ? SimulationTypeEnum.SELF_FUNDING
        : SimulationTypeEnum.FINANCED,
    }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormValues((prev) => ({
      ...prev,
      [name]: Number(value),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!assetId || !financeId || !portfolioId) {
      alert("Nedostaju potrebni ID-jevi (asset, finance ili portfolio).");
      return;
    }

    const simulationFormData: CreateSimulationDto = {
      assetId,
      financialProductId: financeId,
      portfolioId,
      ...formValues,
    };

    let result = null;

    if (useSelfFunding) {
      result = await runSelfFundingSimulation(simulationFormData);
    } else {
      result = await runFinancedSimulation(simulationFormData);
    }

    console.log("REzultat", result);
    if (result) {
      sessionStorage.setItem(
        "simulationFormData",
        JSON.stringify(simulationFormData),
      );
      sessionStorage.setItem("simulationResult", JSON.stringify(result));
      onClose();
      router.push("/simulations/results");
    }
  };

  if (!isOpen) return null;

  const inputClassName =
    "w-full rounded-xl bg-white border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 placeholder-slate-400 focus:border-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-600/20 transition-colors shadow-2xs";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4 overflow-y-auto text-slate-900">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-5 border-b border-slate-200 pb-3.5">
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Kreiraj novu simulaciju
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg px-2 py-0.5 font-bold text-xl leading-none transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs sm:text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Učešće (%)
            </label>
            <input
              type="number"
              name="downPaymentPercentage"
              value={formValues.downPaymentPercentage}
              onChange={handleChange}
              min="0"
              max="100"
              className={inputClassName}
              required
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Rok otplate (meseci)
            </label>
            <input
              type="number"
              name="loanTermMonths"
              value={formValues.loanTermMonths}
              onChange={handleChange}
              min="1"
              className={inputClassName}
              required
            />
          </div>

          <div className="flex items-center gap-3 pt-2.5 pb-2.5 bg-slate-50/80 px-3.5 rounded-xl border border-slate-200">
            <input
              type="checkbox"
              id="selfFundingToggle"
              checked={useSelfFunding}
              onChange={(e) => handleSelfFundingToggle(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 bg-white text-cyan-600 focus:ring-cyan-600/30 cursor-pointer"
            />
            <label
              htmlFor="selfFundingToggle"
              className="text-xs sm:text-sm font-semibold text-slate-800 cursor-pointer select-none"
            >
              Koristi Self-Funding program
            </label>
          </div>

          {useSelfFunding && (
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Buffer meseci (Buffer Months)
              </label>
              <input
                type="number"
                name="bufferMonths"
                value={formValues.bufferMonths || 2}
                onChange={handleChange}
                min="0"
                className={inputClassName}
                required
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-5 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
              disabled={loading}
            >
              Otkaži
            </button>
            <button
              type="submit"
              className="rounded-xl bg-cyan-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-cyan-700 transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
              disabled={loading}
            >
              {loading ? "Pokrećem..." : "Pokreni simulaciju"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
