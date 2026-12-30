"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AdminPage, Segmented } from "@/features/admin/components/admin-ui";
import { ProductType } from "@/features/product-details/types/product-details-types";
import { getApiErrorMessage } from "@/lib/api-error";
import { OfferForm } from "../components/OfferForm";
import { useCreateOffer } from "../hooks/usePartnerOffers";

const TYPES = {
  [ProductType.FINANCIAL_LEASE]: "Finansijski lizing",
  [ProductType.OPERATING_LEASE]: "Operativni lizing",
  [ProductType.CASH_LOAN]: "Keš kredit",
};

export default function NewOfferView() {
  const router = useRouter();
  const create = useCreateOffer();
  const [type, setType] = useState<keyof typeof TYPES>(
    ProductType.FINANCIAL_LEASE,
  );

  return (
    <AdminPage title="Nova ponuda" lead="Kupci je ne vide dok je ne objavite.">
      <OfferForm
        submitLabel="Sačuvajte ponudu"
        isSaving={create.isPending}
        error={
          create.error &&
          getApiErrorMessage(create.error, "Ponuda nije sačuvana.")
        }
        onSubmit={(payload) =>
          create.mutate(
            { ...payload, product_type: type },
            { onSuccess: ({ id }) => router.push(`/partner/ponude/${id}`) },
          )
        }
        onCancel={() => router.push("/partner")}
      >
        <Segmented
          legend="Vrsta"
          name="product_type"
          options={TYPES}
          value={type}
          onChange={setType}
        />
      </OfferForm>
    </AdminPage>
  );
}
