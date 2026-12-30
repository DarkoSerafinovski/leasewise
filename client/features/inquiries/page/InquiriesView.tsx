"use client";

import { useState } from "react";
import Link from "next/link";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import {
  AdminPage,
  EmptyBlock,
  LoadingBlock,
  TextButton,
} from "@/features/admin/components/admin-ui";
import { NotificationsSection } from "@/features/financing/components/NotificationsSection";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, formatDateTime } from "@/lib/format";
import { InquiryData } from "../components/InquiryData";
import { useMyInquiries, useWithdrawInquiry } from "../hooks/useInquiries";
import { CUSTOMER_STATUS } from "../inquiry-status";
import type { Inquiry } from "../types/inquiry";

function InquiryItem({
  inquiry,
  onWithdraw,
}: {
  inquiry: Inquiry;
  onWithdraw: () => void;
}) {
  const { withdrawnAt, sharedData } = inquiry;
  return (
    <li className="border-b border-border py-5">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-2">
        <div>
          <h2 className="text-xl leading-snug font-bold">
            {inquiry.vehicleName}
          </h2>
          <p className="text-subtle">
            {inquiry.providerName},{" "}
            {(
              PRODUCT_TYPES[inquiry.productType] ?? inquiry.productType
            ).toLowerCase()}
          </p>
          <p className="text-subtle">
            {withdrawnAt
              ? `Povučen ${formatDate(withdrawnAt)} Podaci su obrisani.`
              : `Poslat ${formatDateTime(inquiry.createdAt)}`}
          </p>
          {!withdrawnAt && (
            <p
              className={`mt-1 font-bold ${inquiry.status === "won" ? "text-success" : ""}`}
            >
              {CUSTOMER_STATUS[inquiry.status]}
            </p>
          )}
        </div>
        {!withdrawnAt && (
          <TextButton
            onClick={onWithdraw}
            label={`Povucite upit: ${inquiry.vehicleName}, ${inquiry.providerName}`}
          >
            Povucite upit
          </TextButton>
        )}
      </div>
      {sharedData && (
        <details className="mt-2">
          <summary className="min-h-11 w-fit cursor-pointer content-center font-semibold">
            Šta je poslato
          </summary>
          <div className="max-w-2xl space-y-6 pt-3">
            <InquiryData sections={sharedData} />
            <p className="text-subtle">
              Vaša saglasnost: „{inquiry.consentText}“
            </p>
          </div>
        </details>
      )}
    </li>
  );
}

export default function InquiriesView() {
  const { data: inquiries, isPending, error } = useMyInquiries();
  const withdraw = useWithdrawInquiry();
  const [selected, setSelected] = useState<Inquiry | null>(null);

  return (
    <AdminPage
      title="Moji upiti"
      lead="Kome ste poslali svoje podatke i koje. Upit možete da povučete u svakom trenutku."
      error={error && getApiErrorMessage(error, "Upite nije moguće učitati.")}
    >
      <NotificationsSection scope="inquiries" />
      {isPending && <LoadingBlock />}
      {inquiries?.length === 0 && (
        <EmptyBlock>
          Još niste poslali nijedan upit. Šalje se sa strane ponude ili iz
          sačuvane simulacije.{" "}
          <Link href="/assets" className="font-bold underline">
            Izaberite vozilo
          </Link>
        </EmptyBlock>
      )}
      {inquiries && inquiries.length > 0 && (
        <ul className="border-t-2 border-foreground">
          {inquiries.map((inquiry) => (
            <InquiryItem
              key={inquiry.id}
              inquiry={inquiry}
              onWithdraw={() => {
                withdraw.reset();
                setSelected(inquiry);
              }}
            />
          ))}
        </ul>
      )}
      <ConfirmModal
        isOpen={selected !== null}
        title="Povlačenje upita"
        message={`${selected?.providerName ?? ""} na sajtu više neće videti vaše podatke. Ako vas je kuća već kontaktirala ili ih sačuvala kod sebe, brisanje tražite i od nje.`}
        confirmLabel="Povucite upit"
        error={
          withdraw.error &&
          getApiErrorMessage(withdraw.error, "Upit nije povučen.")
        }
        isLoading={withdraw.isPending}
        onConfirm={() =>
          selected &&
          withdraw.mutate(selected.id, { onSuccess: () => setSelected(null) })
        }
        onClose={() => setSelected(null)}
      />
    </AdminPage>
  );
}
