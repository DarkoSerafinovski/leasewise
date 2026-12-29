"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { useVehicle } from "@/features/assets-catalog/hooks/useVehicles";
import { toTermsQuery } from "@/features/eligible-products/financing-terms";
import { formatMonths, formatPercent } from "@/lib/format";
import { fromCalculation } from "../components/report/report-data";
import { SimulationReport } from "../components/report/SimulationReport";
import { useSimulation } from "../hooks/useSimulation";
import {
  useRecommendations,
  useWaysComparison,
} from "../hooks/useSimulationQueries";
import {
  SimulationTypeEnum,
  type CreateSimulationDto,
  type SimulationResultData,
} from "../types/Simulation";

function readStored<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
}

export const SimulationResultsView = () => {
  const router = useRouter();
  const { showError } = useToast();
  const { saveSimulation, loading, error } = useSimulation();
  const [result] = useState(() =>
    readStored<SimulationResultData>("simulationResult"),
  );
  const [parameters] = useState(() =>
    readStored<CreateSimulationDto>("simulationFormData"),
  );
  const comparison = useWaysComparison(parameters);
  const recommendations = useRecommendations(parameters);
  const { data: vehicle } = useVehicle(parameters?.assetId ?? null);

  const handleSave = async () => {
    if (!parameters) {
      showError("Nema sačuvanih parametara simulacije.");
      return;
    }
    if (await saveSimulation(parameters)) router.push("/simulations");
  };

  if (!result) {
    return (
      <div className="space-y-5 py-10">
        <h1 className="text-4xl leading-none font-extrabold tracking-tight">
          Nema rezultata za prikaz
        </h1>
        <p className="max-w-prose text-lg text-subtle">
          Simulacija još nije pokrenuta ili je njen rezultat istekao. Izaberite
          vozilo i ponudu da pokrenete novu.
        </p>
        <Button onClick={() => router.push("/assets")}>Izaberite vozilo</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {parameters && (
        <Link
          href={`/dashboard/portfolios?assetId=${parameters.assetId}&financeId=${parameters.financialProductId}&${toTermsQuery(
            {
              downPaymentPct: parameters.downPaymentPercentage,
              tenureMonths: parameters.loanTermMonths,
            },
          )}`}
          className="block w-fit font-semibold underline underline-offset-4"
        >
          Promenite uslove
        </Link>
      )}

      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
            {vehicle?.name ?? "Rezultat simulacije"}
          </h1>
          {parameters && (
            <p className="mt-3 text-lg text-subtle">
              {parameters.simulationType === SimulationTypeEnum.SELF_FUNDING
                ? "Self-funding"
                : "Kredit ili lizing"}
              , učešće {formatPercent(parameters.downPaymentPercentage)}, na{" "}
              {formatMonths(parameters.loanTermMonths)}
            </p>
          )}
        </div>
        <Button size="lg" onClick={handleSave} isLoading={loading}>
          Sačuvajte simulaciju
        </Button>
      </header>

      {error && (
        <p
          role="alert"
          className="border-2 border-danger p-5 font-semibold text-danger"
        >
          {error}
        </p>
      )}

      <SimulationReport
        data={{
          ...fromCalculation(result),
          comparison: comparison.data,
          recommendations: recommendations.data,
          terms: parameters
            ? {
                assetId: parameters.assetId,
                productId: parameters.financialProductId,
                financing: {
                  downPaymentPct: parameters.downPaymentPercentage,
                  tenureMonths: parameters.loanTermMonths,
                },
              }
            : undefined,
        }}
        isComparing={comparison.isLoading}
        isRecommending={recommendations.isLoading}
        carBody={vehicle?.vehicle?.body_type}
      />
    </div>
  );
};
