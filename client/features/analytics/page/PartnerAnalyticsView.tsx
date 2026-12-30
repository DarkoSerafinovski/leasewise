"use client";

import { useState } from "react";
import Link from "next/link";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { formatPercent } from "@/lib/format";
import { AnalyticsPage, AnalyticsSection } from "../components/AnalyticsPage";
import { BarTimeline } from "../components/BarTimeline";
import { CountsTable } from "../components/CountsTable";
import { DemandSection } from "../components/DemandSection";
import { Steps } from "../components/Steps";
import { usePartnerAnalytics } from "../hooks/useAnalytics";
import type { PartnerAnalytics, PeriodDays } from "../types";

const LINK =
  "font-bold underline decoration-2 underline-offset-4 hover:decoration-4";

function PageSection({ page }: { page: PartnerAnalytics["page"] }) {
  const isEmpty = page.steps.every(({ now }) => now === 0);
  return (
    <AnalyticsSection
      title="Vaša strana"
      lead="Strana koju delite linkom i QR kodom. Vaše sopstvene posete se ne broje dok ste prijavljeni."
    >
      {!page.isPublished && (
        <p className="border-2 border-foreground p-5 text-lg">
          Strana nije objavljena, pa je kupci ne vide.{" "}
          <Link href="/partner/strana" className={LINK}>
            Uredite je i objavite
          </Link>
        </p>
      )}
      {(page.isPublished || !isEmpty) && (
        <>
          <Steps steps={page.steps} />
          <BarTimeline title="Otvaranja strane" bars={page.timeline} />
        </>
      )}
    </AnalyticsSection>
  );
}

function HouseSections({
  house,
}: {
  house: NonNullable<PartnerAnalytics["house"]>;
}) {
  const { waitingInquiries: waiting } = house;
  return (
    <>
      {waiting > 0 && (
        <p className="border-2 border-warning p-5 text-lg font-semibold">
          Novi upiti koji čekaju duže od dva dana: {waiting}.{" "}
          <Link href="/partner/upiti" className={LINK}>
            Pogledajte upite
          </Link>
        </p>
      )}
      <AnalyticsSection
        title="Ponude na platformi"
        lead="Kupci koji su vašu ponudu našli uz neko vozilo iz kataloga."
      >
        <Steps steps={house.steps} />
      </AnalyticsSection>
      <AnalyticsSection title="Po ponudi">
        {house.offers.length > 0 ? (
          <CountsTable
            caption="Brojevi po ponudi"
            columns={["Otvorena", "Simulacije", "Upiti", "Dogovoreno"]}
            rows={house.offers.map((offer) => ({
              id: offer.id,
              title: (
                <Link
                  href={`/partner/ponude/${offer.id}`}
                  className="underline-offset-4 hover:underline"
                >
                  {PRODUCT_TYPES[offer.productType]}
                  {offer.ratePct !== null &&
                    `, ${formatPercent(offer.ratePct)}`}
                </Link>
              ),
              note: offer.isActive ? undefined : "Nije objavljena",
              counts: [
                offer.views,
                offer.simulations,
                offer.inquiries,
                offer.won,
              ],
            }))}
          />
        ) : (
          <p className="border-t-2 border-foreground pt-4 text-lg">
            Još nemate ponuda.
          </p>
        )}
      </AnalyticsSection>
      <DemandSection demand={house.demand} />
    </>
  );
}

/** Statistika kuće ili salona; salon ima samo svoju stranu. */
export default function PartnerAnalyticsView() {
  const [days, setDays] = useState<PeriodDays>("30");
  const query = usePartnerAnalytics(days);
  return (
    <AnalyticsPage
      lead="Koliko kupaca dolazi do vas i šta posle rade."
      days={days}
      onDaysChange={setDays}
      query={query}
    >
      {({ page, house }) => (
        <>
          {house && <HouseSections house={house} />}
          <PageSection page={page} />
        </>
      )}
    </AnalyticsPage>
  );
}
