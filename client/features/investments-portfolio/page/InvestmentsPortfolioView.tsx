"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { useVehicle } from "@/features/assets-catalog/hooks/useVehicles";
import {
  readFinancingTerms,
  toTermsQuery,
} from "@/features/eligible-products/financing-terms";
import { useRiskProfile } from "@/features/investments-profile/hooks/useRiskProfile";
import { useInvestments } from "@/features/market-instruments/hooks/useInvestments";
import { SimulationModal } from "@/features/simulation-result/components/SimulationModal";
import { getApiErrorMessage } from "@/lib/api-error";
import { PortfolioCard } from "../components/PortfolioCard";
import { PortfolioModal } from "../components/PortfolioModal";
import { RiskProfileNote } from "../components/RiskProfileNote";
import { usePortfolios } from "../hooks/usePortfolios";
import type {
  CreateInvestmentPortfolioDto,
  InvestmentPortfolioResponse,
} from "../types/Portfolios";

export default function InvestmentsPortfolioView() {
  const searchParams = useSearchParams();
  const assetId = searchParams.get("assetId");
  const financeId = searchParams.get("financeId");
  const isSimulationMode = Boolean(assetId && financeId);
  const terms = readFinancingTerms(searchParams);

  const { data: riskProfile } = useRiskProfile();
  const { data: vehicle } = useVehicle(assetId);
  const {
    portfolios,
    loading,
    error,
    createPortfolio,
    updatePortfolio,
    activatePortfolio,
  } = usePortfolios();
  const { instruments, fetchInstruments } = useInvestments();
  const { showError } = useToast();

  /** Portfolio u obrascu; `null` je nov, a `undefined` zatvoren obrazac. */
  const [edited, setEdited] = useState<
    InvestmentPortfolioResponse | null | undefined
  >();
  const [simulated, setSimulated] = useState<InvestmentPortfolioResponse>();
  const [busyId, setBusyId] = useState<string>();

  useEffect(() => {
    fetchInstruments();
  }, []);

  const handleSubmit = async (dto: CreateInvestmentPortfolioDto) => {
    if (edited) await updatePortfolio(edited.id, dto);
    else await createPortfolio(dto);
  };

  const toggleActive = async (id: string): Promise<boolean> => {
    setBusyId(id);
    try {
      await activatePortfolio(id);
      return true;
    } catch (err) {
      showError(getApiErrorMessage(err, "Portfolio nije promenjen."));
      return false;
    } finally {
      setBusyId(undefined);
    }
  };

  const selectForSimulation = async (
    portfolio: InvestmentPortfolioResponse,
  ) => {
    if (portfolio.is_active || (await toggleActive(portfolio.id))) {
      setSimulated(portfolio);
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {isSimulationMode && (
        <Link
          href={`/assets/${assetId}/financing/${financeId}?${toTermsQuery(terms)}`}
          className="block w-fit font-semibold underline underline-offset-4"
        >
          Nazad na ponudu
        </Link>
      )}

      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
            {isSimulationMode ? "Gde ulažete novac?" : "Moji portfoliji"}
          </h1>
          <p className="mt-3 max-w-prose text-lg text-subtle">
            {isSimulationMode &&
              `Novac koji ne date odmah za ${vehicle?.name ?? "vozilo"} ostaje uložen. Izaberite portfolio za simulaciju. `}
            U dve od tri godine prinos je između lošije i bolje godine. To je
            procena, a ne garancija.
          </p>
        </div>
        <Button
          variant={isSimulationMode ? "outline" : "primary"}
          onClick={() => setEdited(null)}
        >
          Napravite portfolio
        </Button>
      </header>

      <RiskProfileNote />

      {error ? (
        <p className="border-2 border-danger p-5 font-semibold text-danger">
          {error}
        </p>
      ) : loading ? (
        <div
          className="grid gap-5 xl:grid-cols-2"
          role="status"
          aria-label="Učitavanje portfolija"
        >
          {[0, 1].map((key) => (
            <div key={key} className="h-112 animate-pulse bg-muted" />
          ))}
        </div>
      ) : portfolios.length === 0 ? (
        <p className="border-2 border-border p-8 text-lg">
          Još nemate portfolio. Napravite prvi, a možete krenuti i od gotovog
          predloga.
        </p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {portfolios.map((portfolio) => (
            <PortfolioCard
              key={portfolio.id}
              portfolio={portfolio}
              isSimulationMode={isSimulationMode}
              isBusy={busyId !== undefined}
              maxRiskScore={riskProfile?.risk_tolerance.max_risk_score}
              onEdit={() => setEdited(portfolio)}
              onToggleActive={() => void toggleActive(portfolio.id)}
              onSelectForSimulation={() => void selectForSimulation(portfolio)}
            />
          ))}
        </div>
      )}

      {edited !== undefined && (
        <PortfolioModal
          onClose={() => setEdited(undefined)}
          onSubmit={handleSubmit}
          initialData={edited}
          instruments={instruments}
        />
      )}

      {simulated && assetId && financeId && (
        <SimulationModal
          onClose={() => setSimulated(undefined)}
          assetId={assetId}
          financeId={financeId}
          portfolio={simulated}
          initialTerms={terms}
        />
      )}
    </div>
  );
}
