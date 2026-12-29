import Link from "next/link";
import { DebtFixList } from "@/features/eligible-products/components/DebtNotice";
import { toTermsQuery } from "@/features/eligible-products/financing-terms";
import { formatMoney, formatNumber, formatPercent } from "@/lib/format";
import type {
  SuitabilityAssessment,
  SuitabilityStatus,
} from "../../types/SimulationInsights";
import { localizeText } from "../../utils/reportFormat";
import type { SimulatedTerms } from "./report-data";
import { ReportSection } from "./ReportSection";
import { StatusBadge, type StatusTone } from "./StatusBadge";
import styles from "./report.module.css";

const STATUS: Record<SuitabilityStatus, { tone: StatusTone; label: string }> = {
  ok: { tone: "success", label: "Odgovara vam" },
  warning: { tone: "warning", label: "Uz oprez" },
  not_recommended: { tone: "danger", label: "Nije preporučljivo" },
  unknown: { tone: "neutral", label: "Nedovoljno podataka" },
};

const linkClassName = "font-semibold underline underline-offset-4";

const toWidth = (share: number) => `${Math.min(Math.max(share, 0), 1) * 100}%`;

/** Vrednost u odnosu na granicu; oba dela su od 0 do 1. */
function LimitMeter({
  figure,
  label,
  share,
  limitShare,
  hint,
}: {
  figure: string;
  label: string;
  share: number;
  limitShare: number | null;
  hint: string;
}) {
  return (
    <div>
      <h3>
        <span className="block text-5xl leading-none font-extrabold tracking-tight">
          {figure}
        </span>
        <span className="mt-2 block text-lg font-semibold">{label}</span>
      </h3>
      <div className={`my-4 ${styles.meter}`} aria-hidden="true">
        <div
          className={styles.fill}
          data-over={limitShare !== null && share > limitShare}
          style={{ width: toWidth(share) }}
        />
        {limitShare !== null && (
          <span
            className={styles.limit}
            style={{ left: toWidth(limitShare) }}
          />
        )}
      </div>
      <p className="text-subtle">{hint}</p>
    </div>
  );
}

export function SuitabilityCard({
  suitability,
  terms,
}: {
  suitability: SuitabilityAssessment;
  /** Uslovi za novu simulaciju; bez njih su predlozi samo za čitanje. */
  terms?: SimulatedTerms;
}) {
  const { credit, investment, warnings } = suitability;
  const { profile, portfolioRiskScore } = investment;
  const minDscr = credit.minDscr ?? null;

  return (
    <ReportSection
      title="Da li možete da priuštite"
      description="Provera na osnovu vaših prihoda, dugova i odgovora o riziku. To je savet, a ne odluka banke."
      badge={<StatusBadge {...STATUS[suitability.status]} />}
    >
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
        {credit.projectedDtiPct !== null && (
          <LimitMeter
            figure={
              minDscr === null
                ? formatPercent(credit.projectedDtiPct)
                : `${formatNumber(credit.dscr)} puta`
            }
            label={
              minDscr === null
                ? "prihoda ide na sve vaše rate"
                : "zarada firme pokriva sve rate"
            }
            share={credit.projectedDtiPct / 100}
            limitShare={credit.maxDtiAllowedPct / 100}
            hint={`${
              minDscr === null
                ? `Crta je granica ove ponude, ${formatPercent(credit.maxDtiAllowedPct)}.`
                : `Potrebno je bar ${formatNumber(minDscr)}. Traka je deo zarade koji ide na rate, a crta najveći dozvoljeni.`
            } Najveća rata koju možete da preuzmete je ${formatMoney(credit.maxAffordableInstallment)}${
              credit.existingMonthlyDebt > 0
                ? `, uz ${formatMoney(credit.existingMonthlyDebt)} postojećih obaveza mesečno`
                : ""
            }.`}
          />
        )}
        {portfolioRiskScore !== null && (
          <LimitMeter
            figure={formatNumber(portfolioRiskScore)}
            label="rizik portfolija, od 0 do 1"
            share={portfolioRiskScore}
            limitShare={profile?.maxRiskScore ?? null}
            hint={
              profile
                ? `Crta je granica za vaš profil „${profile.riskToleranceName}“, ${formatNumber(profile.maxRiskScore)}.`
                : "Niste odgovorili na pitanja o riziku, pa ne znamo vašu granicu."
            }
          />
        )}
      </div>

      {warnings.length > 0 && (
        <ul className="max-w-prose list-disc space-y-2 pl-5">
          {warnings.map((warning) => (
            <li key={warning}>{localizeText(warning)}</li>
          ))}
        </ul>
      )}

      {credit.fixes && (
        <div className="border-2 border-warning p-5 sm:p-7">
          <h3 className="mb-1 text-2xl font-extrabold tracking-tight">
            {minDscr === null
              ? "Kako da rata stane u vaše prihode"
              : "Kako da rata stane u zaradu firme"}
          </h3>
          <DebtFixList
            fixes={credit.fixes}
            isBusiness={minDscr !== null}
            renderAction={
              terms &&
              ((next, label) => (
                <Link
                  href={`/dashboard/portfolios?assetId=${terms.assetId}&financeId=${terms.productId}&${toTermsQuery(next)}`}
                  className={linkClassName}
                >
                  Izračunajte<span className="sr-only">: {label}</span>
                </Link>
              ))
            }
          />
        </div>
      )}

      {(credit.withinLimit === null || !profile) && (
        <p>
          Za potpunu proveru dopunite{" "}
          {credit.withinLimit === null && (
            <Link href="/dashboard/profile" className={linkClassName}>
              prihode na profilu
            </Link>
          )}
          {credit.withinLimit === null && !profile && " i "}
          {!profile && (
            <Link
              href="/dashboard/investments-profile"
              className={linkClassName}
            >
              odgovore o riziku
            </Link>
          )}
          .
        </p>
      )}
    </ReportSection>
  );
}
