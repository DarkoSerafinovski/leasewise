"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import {
  AdminPage,
  EmptyBlock,
  LoadingBlock,
  Segmented,
} from "@/features/admin/components/admin-ui";
import { PRODUCT_TYPES } from "@/features/financial-products/components/FinancialProductCard";
import { useReadNotifications } from "@/features/financing/hooks/useNotifications";
import { InquiryData } from "@/features/inquiries/components/InquiryData";
import {
  INQUIRY_STATUSES,
  STATUS_LABELS,
} from "@/features/inquiries/inquiry-status";
import type { InquiryStatus } from "@/features/inquiries/types/inquiry";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, formatDateTime } from "@/lib/format";
import {
  useExportInquiries,
  usePartnerInquiries,
  useSetInquiryStatus,
  type InquiryFilter,
  type PartnerInquiry,
} from "../hooks/usePartnerInquiries";

type FilterOption = InquiryFilter | "all";

const FILTER_LABELS: Record<FilterOption, string> = {
  all: "Svi",
  ...STATUS_LABELS,
  withdrawn: "Povučen",
};

const STATUS_OPTIONS = INQUIRY_STATUSES.map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));

function InquiryRow({ inquiry }: { inquiry: PartnerInquiry }) {
  const setStatus = useSetInquiryStatus(inquiry.id);
  const { sharedData, withdrawnAt } = inquiry;
  const name = sharedData
    ?.find(({ key }) => key === "contact")
    ?.rows.find(({ key }) => key === "name")?.value;
  const isNew = inquiry.status === "new" && !withdrawnAt;

  return (
    <li className="border-b border-border py-5">
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
        <div className="min-w-0">
          <h2 className="text-xl leading-snug font-bold [overflow-wrap:anywhere]">
            {isNew && (
              <span className="mr-2 bg-primary px-2 py-0.5 text-sm text-primary-foreground">
                Nov
              </span>
            )}
            {name ?? "Povučen upit"}
          </h2>
          <p>
            {inquiry.vehicleName},{" "}
            {(
              PRODUCT_TYPES[inquiry.productType] ?? inquiry.productType
            ).toLowerCase()}
          </p>
          <p className="text-subtle">
            Upit {inquiry.number}, {formatDateTime(inquiry.createdAt)}
          </p>
        </div>
        {!withdrawnAt && (
          <div className="w-full sm:w-56">
            <Select
              label="Stanje"
              aria-label={`Stanje upita ${inquiry.number}`}
              options={STATUS_OPTIONS}
              // Dok se čuva, prikazuje se izabrano, a posle greške staro.
              value={setStatus.isPending ? setStatus.variables : inquiry.status}
              disabled={setStatus.isPending}
              onChange={(event) =>
                setStatus.mutate(event.target.value as InquiryStatus)
              }
            />
          </div>
        )}
      </div>
      {setStatus.error && (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {getApiErrorMessage(setStatus.error, "Stanje nije promenjeno.")}
        </p>
      )}
      {withdrawnAt && (
        <p className="mt-2 max-w-prose">
          Kupac je povukao upit {formatDate(withdrawnAt)} Ako ste njegove
          podatke sačuvali kod sebe, obrišite ih i tamo.
        </p>
      )}
      {sharedData && (
        <details className="mt-2">
          <summary className="min-h-11 w-fit cursor-pointer content-center font-semibold">
            Kontakt i uslovi
          </summary>
          <div className="max-w-2xl space-y-6 pt-3">
            <InquiryData sections={sharedData} linkContacts />
            <p className="text-subtle">
              Saglasnost kupca: „{inquiry.consentText}“
            </p>
          </div>
        </details>
      )}
    </li>
  );
}

export default function PartnerInquiriesView() {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [page, setPage] = useState(1);
  const status = filter === "all" ? undefined : filter;
  const { data, isPending, isPlaceholderData, error } = usePartnerInquiries(
    status,
    page,
  );
  const exportCsv = useExportInquiries();
  useReadNotifications("inquiries");

  const counts = data?.counts;
  const total = counts
    ? Object.values(counts).reduce((sum, count) => sum + count, 0)
    : 0;
  const options = Object.fromEntries(
    Object.entries(FILTER_LABELS).map(([key, label]) => {
      const count = key === "all" ? total : counts?.[key as InquiryFilter];
      return [key, counts ? `${label} (${count})` : label];
    }),
  ) as Record<FilterOption, string>;
  // Poslednji upit sa strane može da pređe u drugo stanje.
  const lastPage = data?.totalPages ?? page;
  if (!isPlaceholderData && page > lastPage) setPage(lastPage);

  return (
    <AdminPage
      title="Upiti"
      lead="Kupci koji žele vašu ponudu i dali su saglasnost da ih kontaktirate. Stanje koje izaberete vide i oni."
      error={
        (error && getApiErrorMessage(error, "Upite nije moguće učitati.")) ||
        (exportCsv.error && "Izvoz nije uspeo. Pokušajte ponovo.")
      }
      action={
        total > 0 && (
          <Button
            variant="outline"
            isLoading={exportCsv.isPending}
            disabled={
              filter === "withdrawn" || (status && !counts?.[status])
                ? true
                : exportCsv.isPending
            }
            onClick={() => exportCsv.mutate(status)}
          >
            Preuzmite za Excel
          </Button>
        )
      }
    >
      {isPending && <LoadingBlock />}
      {data && total === 0 && (
        <EmptyBlock>
          Još nema upita. Kupci ih šalju sa strane vaše objavljene ponude, a vi
          dobijate email za svaki nov.
        </EmptyBlock>
      )}
      {data && total > 0 && (
        <>
          <Segmented
            legend="Stanje"
            name="status"
            options={options}
            value={filter}
            onChange={(value) => {
              setFilter(value);
              setPage(1);
            }}
          />
          {data.items.length === 0 ? (
            <EmptyBlock>Nema upita u ovom stanju.</EmptyBlock>
          ) : (
            <ul
              className={`border-t-2 border-foreground ${isPlaceholderData ? "opacity-60" : ""}`}
            >
              {data.items.map((inquiry) => (
                <InquiryRow key={inquiry.id} inquiry={inquiry} />
              ))}
            </ul>
          )}
          {data.totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={data.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </AdminPage>
  );
}
