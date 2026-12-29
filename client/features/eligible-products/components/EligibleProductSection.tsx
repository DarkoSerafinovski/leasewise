"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { RangeField } from "@/features/landing/components/RangeField";
import { useProviders } from "@/features/providers/hooks/useProviders";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatMoney, formatMonths, formatPercent } from "@/lib/format";
import { useVehicle } from "@/features/assets-catalog/hooks/useVehicles";
import { useEligibleProducts } from "../hooks/useEligibleProduct";
import {
  readFinancingTerms,
  TERM_LIMITS,
  toTermsQuery,
} from "../financing-terms";
import { rankOffers } from "../rank-offers";
import type {
  EligibleProduct,
  EligibleProductFilters,
  OfferTerms,
} from "../types/product";
import { EligibleProductsFilterBar } from "./EligibleProductsFilterBar";
import { OfferCard } from "./OfferCard";
import styles from "./offers.module.css";

interface EligibleProductsSectionProps {
  assetId: string;
}

export function EligibleProductsSection({
  assetId,
}: EligibleProductsSectionProps) {
  const [filters, setFilters] = useState<EligibleProductFilters>({});
  const searchParams = useSearchParams();
  const [terms, setTerms] = useState<OfferTerms>({
    downPaymentPct: 20,
    tenureMonths: 60,
    ...readFinancingTerms(searchParams),
  });
  const { providers, fetchProviders } = useProviders();
  const { data: vehicle } = useVehicle(assetId);
  const {
    data: products,
    error,
    isPending,
  } = useEligibleProducts(assetId, filters, terms);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  // Zakup ima nižu ratu jer se vozilo vraća, pa se ne poredi sa otplatom.
  const isRental = (product: EligibleProduct) =>
    product.product_type === "OPERATING_LEASE";
  const groups = [
    {
      title: "Vozilo ostaje vaše",
      text: "Otplaćujete celu cenu vozila.",
      offers: rankOffers((products ?? []).filter((p) => !isRental(p))),
    },
    {
      title: "Vozilo vraćate na kraju",
      text: "Plaćate samo korišćenje, pa je rata niža.",
      offers: rankOffers((products ?? []).filter(isRental)),
    },
  ].filter((group) => group.offers.length > 0);
  const offers = groups.flatMap((group) => group.offers);
  const hasPayments = offers.some(({ product }) => product.suitability);

  return (
    <div className="space-y-6">
      <Link
        href={`/assets/${assetId}`}
        className="block w-fit font-semibold underline underline-offset-4"
      >
        Nazad na vozilo
      </Link>

      <section className={styles.terms}>
        <div>
          <h1 className="text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
            {vehicle
              ? `Ko finansira ${vehicle.name}?`
              : "Ponude za vaše vozilo"}
          </h1>
          <p className="mt-3 text-lg">
            {vehicle &&
              `Cena sa opremom je ${formatMoney(vehicle.total_price, vehicle.currency)}. `}
            Povoljnija ponuda je dalje na putu.
          </p>
        </div>
        {hasPayments && (
          <div className={styles.sliders}>
            <RangeField
              label="Učešće"
              value={terms.downPaymentPct}
              display={formatPercent(terms.downPaymentPct)}
              {...TERM_LIMITS.downPaymentPct}
              step={1}
              onChange={(downPaymentPct) =>
                setTerms({ ...terms, downPaymentPct })
              }
            />
            <RangeField
              label="Rok otplate"
              value={terms.tenureMonths}
              display={formatMonths(terms.tenureMonths)}
              {...TERM_LIMITS.tenureMonths}
              step={12}
              onChange={(tenureMonths) => setTerms({ ...terms, tenureMonths })}
            />
          </div>
        )}
        {!hasPayments && offers.length > 0 && (
          <p className="font-semibold">
            Kada{" "}
            <Link
              href="/dashboard/profile"
              className="underline underline-offset-4"
            >
              u profilu unesete prihod
            </Link>
            , uz svaku ponudu videćete i mesečnu ratu.
          </p>
        )}
      </section>

      <EligibleProductsFilterBar
        filters={filters}
        onChange={setFilters}
        providers={providers}
      />

      {error ? (
        <p className="border-2 border-danger p-5 font-semibold text-danger">
          {getApiErrorMessage(error, "Ponude trenutno nisu dostupne.")}
        </p>
      ) : isPending ? (
        <div className={styles.offers} aria-label="Učitavanje ponuda">
          {[0, 1, 2].map((key) => (
            <div key={key} className="h-56 animate-pulse bg-muted" />
          ))}
        </div>
      ) : offers.length === 0 ? (
        <p className="border-2 border-border p-8 text-lg">
          Nijedna ponuda ne odgovara izboru. Promenite vrstu finansiranja ili
          banku.
        </p>
      ) : (
        <>
          {groups.map(({ title, text, offers: groupOffers }) => (
            <section key={title}>
              <h2 className="text-3xl font-extrabold tracking-tight">
                {title}
              </h2>
              <p className="mt-1 mb-4 text-lg text-subtle">{text}</p>
              <div className={styles.offers}>
                {groupOffers.map((offer) => (
                  <OfferCard
                    key={offer.product.id}
                    offer={offer}
                    terms={terms}
                    carBody={vehicle?.vehicle?.body_type}
                    href={`/assets/${assetId}/financing/${offer.product.id}?${toTermsQuery(terms)}`}
                  />
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}
