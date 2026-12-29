import Link from "next/link";
import {
  READINESS_TITLE,
  ReadinessReport,
} from "@/features/eligible-products/components/ReadinessReport";
import { toTermsQuery } from "@/features/eligible-products/financing-terms";
import type { Readiness } from "@/features/eligible-products/types/product";
import type { SimulatedTerms } from "./report-data";
import { ReportSection } from "./ReportSection";

export function ReadinessSection({
  readiness,
  terms,
}: {
  readiness: Readiness;
  /** Uslovi za novu simulaciju; bez njih su saveti samo za čitanje. */
  terms?: SimulatedTerms;
}) {
  return (
    <ReportSection title={READINESS_TITLE}>
      <ReadinessReport
        readiness={readiness}
        renderAction={
          terms &&
          ((next, label) => (
            <Link
              href={`/dashboard/portfolios?assetId=${terms.assetId}&financeId=${terms.productId}&${toTermsQuery(next)}`}
              className="font-semibold underline underline-offset-4"
            >
              Izračunajte<span className="sr-only">: {label}</span>
            </Link>
          ))
        }
      />
    </ReportSection>
  );
}
