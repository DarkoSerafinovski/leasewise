"use client";

import { useState } from "react";
import { AnalyticsPage, AnalyticsSection } from "../components/AnalyticsPage";
import { BarTimeline } from "../components/BarTimeline";
import { CountsTable } from "../components/CountsTable";
import { DemandSection } from "../components/DemandSection";
import { Steps } from "../components/Steps";
import { useAdminAnalytics } from "../hooks/useAnalytics";
import type { PeriodDays } from "../types";

export default function AdminAnalyticsView() {
  const [days, setDays] = useState<PeriodDays>("30");
  const query = useAdminAnalytics(days);
  return (
    <AnalyticsPage
      lead="Koliko se platforma koristi i koji partneri dobijaju kupce."
      days={days}
      onDaysChange={setDays}
      query={query}
    >
      {({ steps, selfFunding, timeline, partners, vehicles, demand }) => (
        <>
          <AnalyticsSection title="Cela platforma">
            <Steps steps={steps} />
            <BarTimeline title="Sačuvane simulacije" bars={timeline} />
            <p className="text-lg">
              Simulacija u kojima rate plaćaju ulaganja (self-funding):{" "}
              <strong>{selfFunding}</strong>.
            </p>
          </AnalyticsSection>
          <AnalyticsSection
            title="Partneri"
            lead="Najpre oni sa najviše upita. Crta znači da partner nema objavljenu stranu, a salon nema svoje ponude."
          >
            <CountsTable
              caption="Brojevi po partneru"
              columns={[
                "Strana",
                "Otvorene ponude",
                "Simulacije",
                "Upiti",
                "Dogovoreno",
              ]}
              rows={partners.map(({ id, name, kind, pageViews, offers }) => ({
                id,
                title: name,
                note: kind === "salon" ? "Auto-salon" : undefined,
                counts: [
                  pageViews,
                  offers?.views ?? null,
                  offers?.simulations ?? null,
                  offers?.inquiries ?? null,
                  offers?.won ?? null,
                ],
              }))}
            />
          </AnalyticsSection>
          {vehicles.length > 0 && (
            <AnalyticsSection title="Vozila sa najviše simulacija">
              <CountsTable
                caption="Broj simulacija po vozilu"
                columns={["Simulacije"]}
                rows={vehicles.map(({ id, name, simulations }) => ({
                  id,
                  title: name,
                  counts: [simulations],
                }))}
              />
            </AnalyticsSection>
          )}
          <DemandSection demand={demand} />
        </>
      )}
    </AnalyticsPage>
  );
}
