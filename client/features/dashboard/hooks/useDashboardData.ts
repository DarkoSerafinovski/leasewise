import { useProfile } from "@/features/profile/hooks/useProfile";
import { useUserSimulations } from "@/features/simulation-result/hooks/useSimulationQueries";
import { useMyPortfolios } from "@/features/investments-portfolio/hooks/usePortfolios";
import {
  useDocumentTypeOptions,
  useMyDocuments,
} from "@/features/documents/hooks/useDocuments";

/** Broj najnovijih simulacija na pregledu. */
const DASHBOARD_SIMULATIONS = 6;

/** Svaki izvor se učitava i kešira nezavisno, pa greška jednog ne ruši ostale. */
export function useDashboardData() {
  const simulations = useUserSimulations(1, DASHBOARD_SIMULATIONS);
  const portfolios = useMyPortfolios();
  const profile = useProfile();
  const documents = useMyDocuments();
  const documentTypes = useDocumentTypeOptions();

  return { simulations, portfolios, profile, documents, documentTypes };
}
