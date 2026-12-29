import Link from "next/link";
import { usePortfolioPreview } from "@/features/investments-portfolio/hooks/usePortfolios";
import { formatNumber, formatPercent } from "@/lib/format";
import type { useDashboardData } from "../hooks/useDashboardData";
import {
  activePortfolio,
  summarizeDocuments,
} from "../utils/dashboard-metrics";

interface FactProps {
  label: string;
  /** null dok se podatak učitava ili ako učitavanje nije uspelo. */
  value: string | null;
  hint: string;
  href: string;
  action: string;
}

function Fact({ label, value, hint, href, action }: FactProps) {
  return (
    <Link
      href={href}
      className="group flex flex-col border-2 border-border bg-card p-5 transition-colors hover:border-primary sm:p-6"
    >
      <h2 className="font-semibold text-subtle">{label}</h2>
      <p className="mt-2 text-3xl leading-tight font-extrabold tracking-tight">
        {value ?? "-"}
      </p>
      <p className="mt-1">{value && hint}</p>
      <p className="mt-auto pt-5 font-bold underline decoration-2 underline-offset-4 group-hover:decoration-4">
        {action}
      </p>
    </Link>
  );
}

function getDebtFact(ratio: number | null, dscr: number | null) {
  if (ratio === null) {
    return {
      value: "Nije poznata",
      hint: "Unesite prihod da biste videli koju ratu možete da priuštite.",
      action: "Unesite prihod",
    };
  }
  return {
    value: formatPercent(ratio),
    hint:
      ratio === 0
        ? "Nemate unetih mesečnih rata."
        : dscr === null
          ? "prihoda već ide na postojeće obaveze"
          : `zarade već ide na obaveze, pa ih pokriva ${formatNumber(dscr)} puta`,
    action: "Izmenite prihod i dugove",
  };
}

type Data = Pick<
  ReturnType<typeof useDashboardData>,
  "profile" | "portfolios" | "documents" | "documentTypes"
>;

/** Tri podatka od kojih zavise simulacije, svaki sa svojim sledećim korakom. */
export function AccountFacts({
  profile,
  portfolios,
  documents,
  documentTypes,
}: Data) {
  const portfolio = activePortfolio(portfolios.data ?? []);
  const { data: preview } = usePortfolioPreview(portfolio?.compositions ?? []);
  const debt = getDebtFact(
    profile.data?.debtRatioPct ?? null,
    profile.data?.dscr ?? null,
  );
  const docs = summarizeDocuments(
    documents.data ?? [],
    documentTypes.data ?? [],
  );

  return (
    <div className="grid gap-5 md:grid-cols-3">
      <Fact
        label="Zaduženost"
        href="/dashboard/profile"
        {...debt}
        value={profile.data ? debt.value : null}
      />
      <Fact
        label="Aktivan portfolio"
        href="/dashboard/portfolios"
        value={portfolios.data ? (portfolio?.name ?? "Nemate ga") : null}
        hint={
          !portfolio
            ? "Iz njega se u self-fundingu plaćaju rate."
            : preview
              ? `${formatPercent(preview.expectedAnnualReturnPct)} očekivani prinos godišnje`
              : ""
        }
        action={portfolio ? "Pogledajte portfolije" : "Napravite portfolio"}
      />
      <Fact
        label="Obavezni dokumenti"
        href="/dashboard/documents"
        value={
          documents.data && documentTypes.data
            ? `${docs.mandatoryVerified} od ${docs.mandatoryTotal}`
            : null
        }
        hint={
          docs.rejected > 0
            ? `Odbijeno: ${docs.rejected}`
            : docs.pending > 0
              ? `Čeka proveru: ${docs.pending}`
              : "je provereno"
        }
        action="Otvorite dokumente"
      />
    </div>
  );
}
