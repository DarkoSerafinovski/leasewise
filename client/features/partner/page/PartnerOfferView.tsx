"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { AdminPage, LoadingBlock } from "@/features/admin/components/admin-ui";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { ChangeHistory } from "@/features/product-details/components/ChangeHistory";
import { ProductTerms } from "@/features/product-details/components/ProductTerms";
import type { FinancialProductDetails } from "@/features/product-details/types/product-details-types";
import { getApiErrorMessage } from "@/lib/api-error";
import { OfferForm } from "../components/OfferForm";
import {
  useMyOffer,
  useSetOfferStatus,
  useUpdateOffer,
} from "../hooks/usePartnerOffers";

function EditOffer({
  offer,
  onClose,
}: {
  offer: FinancialProductDetails;
  onClose: () => void;
}) {
  const update = useUpdateOffer(offer.id);
  return (
    <OfferForm
      offer={offer}
      submitLabel="Sačuvajte izmene"
      isSaving={update.isPending}
      error={
        update.error &&
        getApiErrorMessage(update.error, "Izmene nisu sačuvane.")
      }
      onSubmit={(payload) => update.mutate(payload, { onSuccess: onClose })}
      onCancel={onClose}
    />
  );
}

/** Da li kupci vide ponudu, sa dugmetom koje to menja. */
function Visibility({ offer }: { offer: FinancialProductDetails }) {
  const status = useSetOfferStatus(offer.id);
  return (
    <section
      className={`flex flex-wrap items-center justify-between gap-4 border-2 p-5 ${offer.is_active ? "border-success" : "border-warning"}`}
    >
      <p className="text-lg">
        <strong>{offer.is_active ? "Objavljena." : "Nije objavljena."}</strong>{" "}
        {offer.is_active
          ? "Kupci je vide i mogu da je izaberu."
          : "Proverite uslove, pa je objavite."}
      </p>
      <Button
        variant={offer.is_active ? "outline" : "primary"}
        isLoading={status.isPending}
        onClick={() => status.mutate(!offer.is_active)}
      >
        {offer.is_active ? "Povucite ponudu" : "Objavite ponudu"}
      </Button>
      {status.error && (
        <p role="alert" className="w-full font-semibold text-danger">
          {getApiErrorMessage(status.error, "Stanje ponude nije promenjeno.")}
        </p>
      )}
    </section>
  );
}

export default function PartnerOfferView() {
  const { offerId } = useParams<{ offerId: string }>();
  const { data: offer, error, isPending } = useMyOffer(offerId);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="space-y-6">
      <Link
        href="/partner"
        className="block w-fit font-semibold underline underline-offset-4"
      >
        Nazad na ponude
      </Link>
      <AdminPage
        title={offer ? PRODUCT_TYPES[offer.product_type] : "Ponuda"}
        error={
          error && getApiErrorMessage(error, "Ponudu nije moguće učitati.")
        }
        action={
          offer &&
          !isEditing && (
            <Button variant="outline" onClick={() => setIsEditing(true)}>
              Izmenite uslove
            </Button>
          )
        }
      >
        {isPending && <LoadingBlock />}
        {offer && isEditing && (
          <EditOffer offer={offer} onClose={() => setIsEditing(false)} />
        )}
        {offer && !isEditing && (
          <div className="space-y-10">
            <Visibility offer={offer} />
            <ProductTerms product={offer} showTax isBusiness={false} />
            <ChangeHistory
              productId={offer.id}
              url={`/partner/offers/${offer.id}/changes`}
            />
          </div>
        )}
      </AdminPage>
    </div>
  );
}
