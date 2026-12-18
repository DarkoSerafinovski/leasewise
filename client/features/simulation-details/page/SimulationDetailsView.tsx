"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSimulation } from "@/features/simulation-result/hooks/useSimulation";
import { AssetDetailsCard } from "../components/AssetDetailsCard";
import { SimulationResultsGrid } from "../components/SimulationResultsGrid";
import { SelfFundingSection } from "../components/SelfFundingSection";
import { FinancingDetailsCard } from "../components/FinancingDetailsCard";
import { LoanParametersCard } from "../components/LoanParametarsCard";
import Link from "next/link";

export const SimulationDetailsView: React.FC = () => {
  const router = useRouter();
  const params = useParams();
  const simulationId = params?.simulationId as string;

  const [exportNotification, setExportNotification] = useState<{
    message: string;
    type: "error" | "info";
  } | null>(null);

  const {
    currentSimulation,
    fetchSimulationDetails,
    exportSimulationPdf,
    exportAiSimulationPdf,
    loading,
    isAiExporting,
    error,
  } = useSimulation();

  useEffect(() => {
    if (simulationId) {
      fetchSimulationDetails(simulationId);
    }
  }, [simulationId]);

  const handleAiExport = async () => {
    if (!currentSimulation) return;
    setExportNotification(null);

    const success = await exportAiSimulationPdf(currentSimulation.id);
    if (!success && error) {
      setExportNotification({
        message: error,
        type: "error",
      });
    }
  };

  const handleStandardPdfExport = async () => {
    if (!currentSimulation) return;
    setExportNotification(null);

    const success = await exportSimulationPdf(currentSimulation.id);
    if (!success && error) {
      setExportNotification({
        message: error || "Došlo je do greške prilikom generisanja PDF-a.",
        type: "error",
      });
    }
  };

  if (loading && !currentSimulation) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center">
        <p className="text-slate-600 text-sm font-medium animate-pulse">
          Učitavanje detalja simulacije...
        </p>
      </div>
    );
  }

  if (!currentSimulation) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-10">
        <div className="max-w-4xl mx-auto space-y-4">
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm font-medium text-rose-700">
            <span>{error || "Simulacija nije pronađena."}</span>
          </div>
          <button
            type="button"
            onClick={() => router.push("/simulations")}
            className="rounded-xl bg-white border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs cursor-pointer"
          >
            &larr; Nazad na listu simulacija
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        {exportNotification && (
          <div className="rounded-xl p-4 text-sm font-medium flex items-center justify-between gap-3 bg-amber-50 border border-amber-200 text-amber-900 shadow-2xs">
            <div className="flex items-center gap-2">
              <span className="text-amber-600 font-bold">⚠️</span>
              <span>{exportNotification.message}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleAiExport}
                className="underline font-semibold text-amber-900 hover:text-slate-950 transition-colors cursor-pointer"
              >
                Pokušaj ponovo
              </button>
              <button
                type="button"
                onClick={() => setExportNotification(null)}
                className="text-slate-500 hover:text-slate-800 px-1.5 py-0.5 rounded-md hover:bg-amber-100/70 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-6">
          <button
            type="button"
            onClick={() => router.push("/simulations")}
            className="inline-flex items-center text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors self-start cursor-pointer"
          >
            &larr; Nazad na sve simulacije
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleAiExport}
              disabled={isAiExporting || loading}
              className="rounded-xl bg-white border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors shadow-2xs flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isAiExporting ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-cyan-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>Generisanje AI...</span>
                </>
              ) : (
                <>
                  <span className="text-xs text-cyan-600">✦</span>
                  <span>AI analiza</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleStandardPdfExport}
              disabled={loading || isAiExporting}
              className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-700 transition-colors shadow-xs flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              Export u PDF
            </button>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Detalji simulacije
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 mt-2">
            <span>
              Korišćen portfolio:{" "}
              <Link
                href="/dashboard/portfolios"
                className="text-cyan-700 font-semibold hover:text-cyan-800 hover:underline transition-colors"
              >
                {currentSimulation.portfolio.name}
              </Link>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <AssetDetailsCard
            asset={currentSimulation.asset}
            totalPrice={currentSimulation.result.assetPrice}
          />
          <FinancingDetailsCard
            assetId={currentSimulation.asset_id}
            product={currentSimulation.product}
            simulationType={currentSimulation.simulationType}
          />

          <LoanParametersCard
            down_payment_pct={currentSimulation.down_payment_pct}
            loanTermMonths={currentSimulation.loanTermMonths}
            createdAt={currentSimulation.createdAt}
          />
        </div>

        <SimulationResultsGrid result={currentSimulation.result} />

        {currentSimulation.selfFundingProgram && (
          <SelfFundingSection program={currentSimulation.selfFundingProgram} />
        )}
      </div>
    </div>
  );
};
