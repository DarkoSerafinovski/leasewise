"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useVehicle } from "@/features/assets-catalog/hooks/useVehicles";
import { fromSavedSimulation } from "@/features/simulation-result/components/report/report-data";
import { SimulationReport } from "@/features/simulation-result/components/report/SimulationReport";
import { useSimulation } from "@/features/simulation-result/hooks/useSimulation";
import { useSimulationDetails } from "@/features/simulation-result/hooks/useSimulationQueries";
import { getApiErrorMessage } from "@/lib/api-error";
import { SimulationFacts } from "../components/SimulationFacts";

const alertClassName = "border-2 border-danger p-5 font-semibold text-danger";

export const SimulationDetailsView = () => {
  const { simulationId } = useParams<{ simulationId: string }>();
  const {
    data: simulation,
    isPending,
    error: loadError,
  } = useSimulationDetails(simulationId);
  const { data: vehicle } = useVehicle(simulation?.asset_id ?? null);
  const {
    exportSimulationPdf,
    exportAiSimulationPdf,
    loading: isExporting,
    isAiExporting,
    error: exportError,
  } = useSimulation();

  return (
    <div className="space-y-8 pb-8">
      <Link
        href="/simulations"
        className="block w-fit font-semibold underline underline-offset-4"
      >
        Nazad na simulacije
      </Link>

      {simulation ? (
        <>
          <header className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
                {simulation.asset.name}
              </h1>
              <p className="mt-3 text-lg text-subtle">
                {simulation.simulationType === "self_funding"
                  ? "Self-funding"
                  : "Kredit ili lizing"}
                , portfolio {simulation.portfolio.name}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                size="lg"
                disabled={isExporting}
                isLoading={isAiExporting}
                onClick={() => exportAiSimulationPdf(simulation.id)}
              >
                {isAiExporting ? "Pišemo analizu..." : "AI analiza (PDF)"}
              </Button>
              <Button
                size="lg"
                disabled={isAiExporting}
                isLoading={isExporting}
                onClick={() => exportSimulationPdf(simulation.id)}
              >
                Preuzmite PDF
              </Button>
            </div>
          </header>

          {exportError && (
            <p role="alert" className={alertClassName}>
              {exportError}
            </p>
          )}

          <SimulationReport
            data={fromSavedSimulation(simulation)}
            carBody={vehicle?.vehicle?.body_type}
          />
          <SimulationFacts simulation={simulation} />
        </>
      ) : isPending ? (
        <div
          className="h-96 animate-pulse bg-muted"
          role="status"
          aria-label="Učitavanje simulacije"
        />
      ) : (
        <p role="alert" className={alertClassName}>
          {getApiErrorMessage(loadError, "Simulacija nije pronađena.")}
        </p>
      )}
    </div>
  );
};
