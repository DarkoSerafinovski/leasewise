"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { recordOfferView } from "@/features/analytics/record-event";
import { useVehicle } from "@/features/assets-catalog/hooks/useVehicles";
import { DebtNotice } from "@/features/eligible-products/components/DebtNotice";
import {
  READINESS_TITLE,
  ReadinessReport,
} from "@/features/eligible-products/components/ReadinessReport";
import {
  clampTerms,
  readFinancingTerms,
  toTermsQuery,
} from "@/features/eligible-products/financing-terms";
import { useOfferEstimate } from "@/features/eligible-products/hooks/useOfferEstimate";
import type { OfferTerms } from "@/features/eligible-products/types/product";
import { InquiryPrompt } from "@/features/inquiries/components/InquiryPrompt";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatPercent } from "@/lib/format";
import { isClientRole } from "@/lib/roles";
import { ChangeHistory } from "../components/ChangeHistory";
import { PaymentSummary } from "../components/PaymentSummary";
import { ProductEditForm } from "../components/ProductEditForm";
import { ProductHero } from "../components/ProductHero";
import { ProductTerms } from "../components/ProductTerms";
import { useFinancialProduct } from "../hooks/useFinancialProductDetails";
import {
  ProductType,
  type FinancialProductDetails,
} from "../types/product-details-types";

const linkClassName = "block w-fit font-semibold underline underline-offset-4";

export default function ProductDetailsView() {
  const { financeId, assetId } = useParams<{
    financeId: string;
    /** Ne postoji kada admin otvori proizvod iz svoje liste. */
    assetId?: string;
  }>();
  const { data: product, error } = useFinancialProduct(financeId);

  if (error) {
    return (
      <p className="border-2 border-danger p-5 font-semibold text-danger">
        {getApiErrorMessage(error, "Ponuda trenutno nije dostupna.")}
      </p>
    );
  }
  if (!product) {
    return (
      <div
        className="h-96 animate-pulse bg-muted"
        role="status"
        aria-label="Učitavanje ponude"
      />
    );
  }
  return <LoadedProduct product={product} assetId={assetId ?? null} />;
}

function LoadedProduct({
  product,
  assetId,
}: {
  product: FinancialProductDetails;
  assetId: string | null;
}) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const isClient = isClientRole(user?.role);
  const [isEditing, setIsEditing] = useState(false);
  const { conditions } = product;
  const limits = {
    minDownPaymentPct: Number(conditions.min_down_payment_pct),
    maxTenureMonths: conditions.max_tenure_months,
  };
  const searchParams = useSearchParams();
  const [selectedTerms, setTerms] = useState<OfferTerms>({
    downPaymentPct: 20,
    tenureMonths: 60,
    ...readFinancingTerms(searchParams),
  });
  const terms = clampTerms(selectedTerms, limits);

  const isCounted = !!assetId && isClient;
  useEffect(() => {
    if (isCounted) recordOfferView(product.id);
  }, [isCounted, product.id]);

  const { data: vehicle } = useVehicle(assetId);
  const { offer, isPending, isUpdating } = useOfferEstimate(
    assetId,
    product.id,
    terms,
  );
  const suitability = offer?.suitability;
  const isRental = product.product_type === ProductType.OPERATING_LEASE;
  // Server spušta učešće kada je veće od cene celog zakupa.
  const paidTerms =
    suitability && !isUpdating
      ? {
          downPaymentPct: suitability.assumedDownPaymentPct,
          tenureMonths: suitability.assumedTenureMonths,
        }
      : terms;
  const query = toTermsQuery(paidTerms);

  if (isEditing) {
    return (
      <div className="space-y-6">
        <h1 className="text-4xl leading-none font-extrabold tracking-tight">
          Izmena ponude, {product.provider?.name}
        </h1>
        <ProductEditForm
          product={product}
          onClose={() => setIsEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-4">
        <Link
          href={
            assetId
              ? `/assets/${assetId}/financing?${query}`
              : "/admin/financial-products"
          }
          className={linkClassName}
        >
          {assetId ? "Nazad na ponude" : "Nazad na proizvode"}
        </Link>
        {isAdmin && (
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            Izmenite uslove
          </Button>
        )}
      </div>

      {!product.is_active && (
        <p className="border-2 border-warning p-5 font-semibold">
          Ova ponuda trenutno nije aktivna.
        </p>
      )}

      <ProductHero
        product={product}
        vehicle={
          vehicle && { name: vehicle.name, body: vehicle.vehicle?.body_type }
        }
        suitability={suitability}
        isUpdating={isUpdating}
        terms={terms}
        minDownPaymentPct={Math.ceil(limits.minDownPaymentPct)}
        simulationHref={
          assetId && isClient
            ? `/dashboard/portfolios?assetId=${assetId}&financeId=${product.id}&${query}`
            : undefined
        }
        onTermsChange={setTerms}
      />

      {!isUpdating &&
        suitability &&
        suitability.assumedDownPaymentPct !== terms.downPaymentPct && (
          <p className="border-2 border-warning p-5 font-semibold">
            Učešće od {formatPercent(terms.downPaymentPct)} je veće od cene
            celog zakupa, pa je rata izračunata za{" "}
            {formatPercent(suitability.assumedDownPaymentPct)}.
          </p>
        )}
      {suitability && (
        <DebtNotice suitability={suitability} onApply={setTerms} />
      )}
      {assetId && isClient && !isPending && !suitability && (
        <p className="text-lg">
          {offer ? (
            <>
              Kada{" "}
              <Link
                href="/dashboard/profile"
                className="underline underline-offset-4"
              >
                u profilu unesete prihod
              </Link>
              , ovde ćete videti mesečnu ratu.
            </>
          ) : (
            "Za ovo vozilo i izabrane uslove ova ponuda nije dostupna."
          )}
        </p>
      )}

      {suitability && vehicle && (
        <PaymentSummary
          price={Number(vehicle.total_price)}
          downPaymentPct={suitability.assumedDownPaymentPct}
          months={suitability.assumedTenureMonths}
          monthlyPayment={suitability.estimatedMonthlyPayment}
          processingFeePct={Number(conditions.processing_fee_pct ?? 0)}
          isRental={isRental}
        />
      )}

      {assetId && isClient && offer && !isUpdating && (
        <InquiryPrompt
          providerId={product.provider?.id}
          terms={{ assetId, productId: product.id, ...paidTerms }}
        />
      )}

      {suitability?.readiness && (
        <section className="space-y-7 border-t-2 border-foreground pt-6">
          <h2 className="text-3xl leading-tight font-extrabold tracking-tight">
            {READINESS_TITLE}
          </h2>
          <ReadinessReport
            readiness={suitability.readiness}
            renderAction={(next, label) => (
              <button
                type="button"
                onClick={() => setTerms(next)}
                className="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
              >
                Primenite<span className="sr-only">: {label}</span>
              </button>
            )}
          />
        </section>
      )}

      <ProductTerms
        product={product}
        showTax={user?.role !== "individual"}
        isBusiness={user?.role === "business"}
      />
      {isAdmin && (
        <ChangeHistory
          productId={product.id}
          url={`/financial-products/${product.id}/changes`}
        />
      )}
    </div>
  );
}
