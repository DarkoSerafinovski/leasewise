import type { ReactNode } from "react";
import type { CarBody } from "@/components/public/Car";
import { getWealthTimeline, type ReportData } from "./report-data";
import { BurdenSection } from "./BurdenSection";
import { CashPriceSection } from "./CashPriceSection";
import { CostComparison } from "./CostComparison";
import { CrisisSection } from "./CrisisSection";
import { DetailedBreakdown } from "./DetailedBreakdown";
import { EarlyRepaymentSection } from "./EarlyRepaymentSection";
import { EndStateSection } from "./EndStateSection";
import { InstallmentsSection } from "./InstallmentsSection";
import { InvestmentSection } from "./InvestmentSection";
import { OwnBusinessSection } from "./OwnBusinessSection";
import { ReadinessSection } from "./ReadinessSection";
import { RentalLimitSection } from "./RentalLimitSection";
import {
  RecommendationsLoading,
  RecommendationsSection,
} from "./RecommendationsSection";
import { RiskSection } from "./RiskSection";
import { SuitabilityCard } from "./SuitabilityCard";
import { TaxShieldCard } from "./TaxShieldCard";
import { VehicleDebtSection } from "./VehicleDebtSection";
import { VehicleEarningsSection } from "./VehicleEarningsSection";
import { VerdictCard } from "./VerdictCard";
import { WaysSection, WaysSectionLoading } from "./WaysSection";

/** Isti prikaz za svež rezultat i za sačuvanu simulaciju. */
export function SimulationReport({
  data,
  carBody,
  isComparing = false,
  isRecommending = false,
  explanation,
}: {
  data: ReportData;
  carBody?: CarBody;
  /** Poređenje sa ostalim načinima se još računa. */
  isComparing?: boolean;
  /** Preporuke se još računaju. */
  isRecommending?: boolean;
  /** Objašnjenje rečima; postoji samo za sačuvanu simulaciju. */
  explanation?: ReactNode;
}) {
  const { suitability, tco, riskAnalysis, taxShield, scenario } = data;
  const { isOutdatedRental, investmentCosts, selfFunding, comparison } = data;
  const timeline = getWealthTimeline(data);
  const isOldSimulation = !tco && !suitability;
  const missingRisk =
    !isOldSimulation && scenario === "self_funding" && !riskAnalysis;

  return (
    <div className="space-y-12">
      {isOutdatedRental && (
        <p className="border-2 border-warning p-5 font-semibold">
          Ova simulacija je računala operativni lizing kao kredit, pa brojevi
          nisu tačni. Pokrenite novu simulaciju za isto vozilo.
        </p>
      )}
      {!investmentCosts && !isOutdatedRental && (
        <p className="border-2 border-warning p-5 font-semibold">
          Ova simulacija je računata bez poreza na zaradu i provizije na
          ulaganja, pa ishod obično izgleda lepše od stvarnog. Pokrenite novu
          simulaciju za isto vozilo.
        </p>
      )}
      <VerdictCard data={data} carBody={carBody} />
      {explanation}
      {timeline && <EndStateSection data={data} timeline={timeline} />}
      {timeline && selfFunding && (
        <InstallmentsSection data={data} timeline={timeline} />
      )}
      {timeline && data.vehicleDebt && (
        <VehicleDebtSection debt={data.vehicleDebt} timeline={timeline} />
      )}
      {data.earlyRepayment && (
        <EarlyRepaymentSection repayment={data.earlyRepayment} />
      )}
      {isComparing && <WaysSectionLoading />}
      {comparison && (
        <WaysSection data={data} comparison={comparison} terms={data.terms} />
      )}
      {comparison?.cashPrice && (
        <CashPriceSection
          price={comparison.cashPrice}
          isCompany={!!taxShield}
        />
      )}
      {comparison?.rentalLimit && (
        <RentalLimitSection
          limit={comparison.rentalLimit}
          isCompany={!!taxShield}
        />
      )}
      {data.businessCase && (
        <>
          <OwnBusinessSection business={data.businessCase.ownBusiness} />
          <VehicleEarningsSection
            earnings={data.businessCase.vehicleEarnings}
            isRental={!!tco?.vehicleReturned}
          />
        </>
      )}
      {isRecommending && <RecommendationsLoading />}
      {data.recommendations && (
        <RecommendationsSection
          data={data}
          recommendations={data.recommendations}
        />
      )}
      {tco && <CostComparison tco={tco} />}
      {investmentCosts && <InvestmentSection costs={investmentCosts} />}
      {suitability && (
        <SuitabilityCard suitability={suitability} terms={data.terms} />
      )}
      {suitability?.burden && tco && (
        <BurdenSection
          burden={suitability.burden}
          months={tco.horizonMonths}
          isSelfFunding={scenario === "self_funding"}
        />
      )}
      {suitability?.readiness && (
        <ReadinessSection
          readiness={suitability.readiness}
          terms={data.terms}
        />
      )}
      {data.crisisTest && (
        <CrisisSection
          test={data.crisisTest}
          isSelfFunding={scenario === "self_funding"}
        />
      )}
      {riskAnalysis && (
        <RiskSection
          risk={riskAnalysis}
          processingFee={tco?.processingFee ?? 0}
        />
      )}
      {taxShield && <TaxShieldCard taxShield={taxShield} />}
      {(isOldSimulation || missingRisk) && (
        <p className="border-2 border-border p-5">
          {isOldSimulation
            ? "Ova simulacija je sačuvana bez provere podobnosti, poređenja troškova i analize rizika. Pokrenite novu simulaciju za isto vozilo da ih dobijete."
            : "Ova simulacija je sačuvana bez analize rizika. Pokrenite novu simulaciju za isto vozilo da je dobijete."}
        </p>
      )}
      <DetailedBreakdown data={data} />
    </div>
  );
}
