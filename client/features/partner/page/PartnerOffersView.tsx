"use client";

import Link from "next/link";
import {
  AdminPage,
  EmptyBlock,
  LoadingBlock,
} from "@/features/admin/components/admin-ui";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { getContractRatePct } from "@/features/financial-products/contract-rate";
import type { FinancialProductDetails } from "@/features/product-details/types/product-details-types";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatMonths, formatPercent } from "@/lib/format";
import { useMyOffers, useMyProvider } from "../hooks/usePartnerOffers";

function OfferRow({ offer }: { offer: FinancialProductDetails }) {
  const { conditions } = offer;
  return (
    <li className="border-b border-border">
      <Link
        href={`/partner/ponude/${offer.id}`}
        className="grid items-center gap-x-8 gap-y-1 py-5 hover:bg-accent sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:px-3"
      >
        <span className="text-4xl leading-none font-extrabold tracking-tight">
          {formatPercent(getContractRatePct(conditions))}
        </span>
        <span>
          <strong className="block text-xl">
            {PRODUCT_TYPES[offer.product_type]}
          </strong>
          <span className="text-subtle">
            {conditions.is_variable ? "Promenljiva" : "Fiksna"} kamata, učešće
            od {formatPercent(conditions.min_down_payment_pct)}, rok do{" "}
            {formatMonths(conditions.max_tenure_months)}
          </span>
        </span>
        <span
          className={`font-bold ${offer.is_active ? "text-success" : "text-subtle"}`}
        >
          {offer.is_active ? "Objavljena" : "Nije objavljena"}
        </span>
      </Link>
    </li>
  );
}

/** Početna strana partnera: sve ponude njegove kuće. */
export default function PartnerOffersView() {
  const { data: provider } = useMyProvider();
  const { data: offers, error, isPending } = useMyOffers();

  return (
    <AdminPage
      title={provider?.name ?? "Ponude"}
      lead="Uslovi koje ovde unesete odmah važe u svim obračunima koje kupci vide."
      error={error && getApiErrorMessage(error, "Ponude nije moguće učitati.")}
      action={
        <Link
          href="/partner/ponude/nova"
          className="inline-flex h-12 items-center bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
        >
          Nova ponuda
        </Link>
      }
    >
      {isPending && <LoadingBlock />}
      {offers?.length === 0 && <EmptyBlock>Još nemate ponuda.</EmptyBlock>}
      {offers && offers.length > 0 && (
        <ul className="border-t-2 border-foreground">
          {offers.map((offer) => (
            <OfferRow key={offer.id} offer={offer} />
          ))}
        </ul>
      )}
    </AdminPage>
  );
}
