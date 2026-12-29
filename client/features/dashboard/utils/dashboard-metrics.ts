import type { InvestmentPortfolioResponse } from "@/features/investments-portfolio/types/Portfolios";
import {
  DocumentStatus,
  type DocumentType,
  type UserDocument,
} from "@/features/documents/types/document";
import {
  fromSavedSimulation,
  getCashAdvantage,
} from "@/features/simulation-result/components/report/report-data";
import type { SimulationItemResponse } from "@/features/simulation-result/types/Simulation";

/** Računa samo vrste koje važe za nalog; ostali poslati dokumenti ne utiču. */
export function summarizeDocuments(
  allDocuments: UserDocument[],
  types: DocumentType[],
) {
  const typeIds = new Set(types.map((t) => t.id));
  const documents = allDocuments.filter((d) => typeIds.has(d.doc_type_id));
  const mandatory = types.filter((t) => t.is_mandatory);
  const verifiedTypeIds = new Set(
    documents
      .filter((d) => d.status === DocumentStatus.VERIFIED)
      .map((d) => d.doc_type_id),
  );
  return {
    mandatoryTotal: mandatory.length,
    mandatoryVerified: mandatory.filter((t) => verifiedTypeIds.has(t.id))
      .length,
    pending: documents.filter((d) => d.status === DocumentStatus.PENDING)
      .length,
    rejected: documents.filter((d) => d.status === DocumentStatus.REJECTED)
      .length,
  };
}

export function activePortfolio(portfolios: InvestmentPortfolioResponse[]) {
  return portfolios.find((p) => p.is_active) ?? null;
}

/** Razlika u odnosu na keš, ili null za zakup sačuvan po starom obračunu. */
export function savedCashAdvantage(
  simulation: SimulationItemResponse,
): number | null {
  const data = fromSavedSimulation(simulation);
  return data.isOutdatedRental ? null : Math.round(getCashAdvantage(data));
}

export const simulationTypeLabel = (simulation: SimulationItemResponse) =>
  simulation.simulationType === "self_funding"
    ? "Self-funding"
    : "Kredit ili lizing";
