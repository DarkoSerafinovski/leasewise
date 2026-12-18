"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { SimulationResultData } from "../types/Simulation";
import { useSimulation } from "../hooks/useSimulation";
import { formatKeyLabel, formatValue } from "../utils/simulationFormatters";

export const SimulationResultsView: React.FC = () => {
  const router = useRouter();
  const { saveSimulation, loading, error } = useSimulation();

  const [resultData] = useState<SimulationResultData | null>(() => {
    if (typeof window === "undefined") return null;
    const savedResult = sessionStorage.getItem("simulationResult");
    if (!savedResult) return null;
    try {
      return JSON.parse(savedResult) as SimulationResultData;
    } catch (e) {
      console.error("Greška pri parsiranju rezultata simulacije", e);
      return null;
    }
  });

  const handleSave = async () => {
    const savedParameters = sessionStorage.getItem("simulationFormData");
    if (!savedParameters) {
      alert("Nema sačuvanih parametara simulacije.");
      return;
    }

    try {
      const simulationFormData = JSON.parse(savedParameters);
      const success = await saveSimulation(simulationFormData);

      if (success) {
        router.push("/simulations");
      }
    } catch (e) {
      console.error("Greška prilikom čuvanja simulacije:", e);
      alert("Došlo je do greške prilikom čuvanja.");
    }
  };

  if (!resultData) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-6">
        <div className="text-center space-y-4 max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center mx-auto text-slate-600 text-lg">
            📊
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            Nema pronađenih rezultata
          </h2>
          <p className="text-slate-600 text-sm">
            Izgleda da niste pokrenuli nijednu simulaciju ili su podaci istekli.
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700 transition-colors shadow-xs cursor-pointer"
          >
            Vrati se na početnu
          </button>
        </div>
      </div>
    );
  }

  const scalarEntries = Object.entries(resultData).filter(
    ([key, value]) => typeof value !== "object" && key !== "message",
  );

  const selfFundingData =
    "selfFunding" in resultData ? resultData.selfFunding : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Simulacija uspešno izvršena
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 mt-1">
              Rezultati analize
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Pregled ključnih finansijskih pokazatelja, troškova i performansi
              modela.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={loading}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Čuvanje..." : "Sačuvaj"}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm font-medium text-rose-700 flex items-center justify-between">
            <span>{error}</span>
          </div>
        )}

        {resultData.message && (
          <div
            className={`rounded-2xl border p-5 shadow-2xs ${
              resultData.netBenefit > 0
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-amber-50 border-amber-200 text-amber-900"
            }`}
          >
            <div className="flex items-start gap-3">
              <div>
                <h3 className="font-bold text-xs uppercase tracking-wider">
                  Zaključak analize
                </h3>
                <p className="text-sm mt-1 text-slate-800">
                  {resultData.message}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Ključni finansijski pokazatelji
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {scalarEntries.map(([key, value]) => (
              <div
                key={key}
                className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col justify-between space-y-2 shadow-2xs hover:border-slate-300 transition-colors"
              >
                <span className="text-xs font-medium text-slate-500">
                  {formatKeyLabel(key)}
                </span>
                <span className="text-lg font-bold text-slate-900 tracking-tight">
                  {formatValue(key, value)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {selfFundingData && (
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Self-Funding Parametri
            </h3>
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3.5">
                <h4 className="text-base font-bold text-slate-900">
                  Status samoodrživosti
                </h4>
                <span
                  className={`px-3 py-1 text-xs rounded-full font-semibold border ${
                    selfFundingData.isFullySelfSustained
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-rose-50 text-rose-700 border-rose-200"
                  }`}
                >
                  {selfFundingData.isFullySelfSustained
                    ? "Potpuno samoodrživ"
                    : "Potrošen bafer"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div className="bg-slate-50/80 border border-slate-200 p-3.5 rounded-xl flex justify-between items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    Mesečni bafer (meseci)
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {selfFundingData.bufferMonths}
                  </span>
                </div>

                <div className="bg-slate-50/80 border border-slate-200 p-3.5 rounded-xl flex justify-between items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    Inicijalni bafer
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {formatValue("bufferValue", selfFundingData.bufferValue)}
                  </span>
                </div>

                <div className="bg-slate-50/80 border border-slate-200 p-3.5 rounded-xl flex justify-between items-center gap-2">
                  <span className="text-xs font-medium text-slate-500">
                    Mesec pražnjenja bafera
                  </span>
                  <span className="text-sm font-bold text-slate-900">
                    {selfFundingData.depletedMonth ?? "Nije ispražnjen"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
