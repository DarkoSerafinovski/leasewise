"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Pagination } from "@/components/ui/Pagination";
import { UserRole, useAuth } from "@/context/AuthContext";
import { useInvestments } from "@/features/market-instruments/hooks/useInvestments";
import { getApiErrorMessage } from "@/lib/api-error";
import { CorrelationFilters } from "../components/CorrelationFilters";
import { CorrelationItem } from "../components/CorrelationItem";
import { MarketCorrelationModal } from "../components/MarketCorrelationModal";
import {
  useCorrelations,
  useDeleteCorrelation,
  useSaveCorrelation,
} from "../hooks/useCorrelations";
import type {
  CreateCorrelationDto,
  MarketCorrelationResponse,
} from "../types/Correlations";

const NO_FILTERS = { instrumentId: "", otherInstrumentId: "", sort: "" };

const EMPTY_FORM: CreateCorrelationDto = {
  instrument_a_id: "",
  instrument_b_id: "",
  correlation_coefficient: 0,
};

const formatPairs = (count: number) => {
  const last = count % 10;
  const isTeen = count % 100 > 10 && count % 100 < 15;
  let word = "parova";
  if (last === 1 && !isTeen) word = "par";
  else if (last > 1 && last < 5 && !isTeen) word = "para";
  return `${count.toLocaleString("sr-RS")} ${word}`;
};

export default function MarketCorrelationsView() {
  const { user } = useAuth();
  const isAdmin = user?.role === UserRole.ADMIN;

  const [filters, setFilters] = useState(NO_FILTERS);
  const [page, setPage] = useState(1);
  const { data, error, isPending } = useCorrelations(filters, page);
  const { instruments, fetchInstruments } = useInvestments();
  const saveCorrelation = useSaveCorrelation();
  const removeCorrelation = useDeleteCorrelation();

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<MarketCorrelationResponse | null>(
    null,
  );
  const [formData, setFormData] = useState(EMPTY_FORM);

  useEffect(() => {
    fetchInstruments();
  }, []);

  const changeFilters = (next: typeof filters) => {
    setFilters(next);
    setPage(1);
  };

  const openModal = (item: MarketCorrelationResponse | null) => {
    saveCorrelation.reset();
    setEditing(item);
    setFormData(
      item
        ? {
            instrument_a_id: item.instrument_a.id,
            instrument_b_id: item.instrument_b.id,
            correlation_coefficient: item.correlation_coefficient,
          }
        : EMPTY_FORM,
    );
    setIsModalOpen(true);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    saveCorrelation.mutate(
      {
        id: editing?.id,
        dto: {
          ...formData,
          correlation_coefficient: Number(formData.correlation_coefficient),
        },
      },
      { onSuccess: () => setIsModalOpen(false) },
    );
  };

  const isPair = !!filters.instrumentId && !!filters.otherInstrumentId;
  const failure = error ?? removeCorrelation.error;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl leading-none font-extrabold tracking-tight sm:text-5xl">
            Tržišne korelacije
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-subtle">
            Koliko se dva instrumenta kreću zajedno: 1 znači isto, 0 nepovezano,
            a -1 suprotno. Izaberite dva instrumenta da vidite njihov odnos.
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => openModal(null)}>Dodaj korelaciju</Button>
        )}
      </div>

      <CorrelationFilters
        filters={filters}
        instruments={instruments}
        onChange={changeFilters}
      />

      {failure && (
        <p className="border-2 border-danger p-5 font-semibold text-danger">
          {getApiErrorMessage(failure, "Korelacije trenutno nisu dostupne.")}
        </p>
      )}

      <div>
        <div className="flex min-h-11 items-center justify-between gap-4 border-t-2 border-foreground pt-3">
          <p className="text-xl font-extrabold" aria-live="polite">
            {data && !error && formatPairs(data.total)}
          </p>
          {(filters.instrumentId || filters.otherInstrumentId) && (
            <button
              type="button"
              onClick={() =>
                changeFilters({ ...NO_FILTERS, sort: filters.sort })
              }
              className="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
            >
              Prikaži sve parove
            </button>
          )}
        </div>

        {isPending && (
          <div className="mt-3 h-96 animate-pulse bg-muted" aria-busy="true" />
        )}
        {!error && data?.total === 0 && (
          <p className="mt-3 border-2 border-border p-8 text-lg">
            Za ovaj izbor nema upisane korelacije.
          </p>
        )}
        {!error && data && data.total > 0 && (
          <>
            <ul className={isPair ? "mt-3" : ""}>
              {data.data.map((item) => (
                <CorrelationItem
                  key={item.id}
                  item={item}
                  isFeatured={isPair && data.total === 1}
                  isAdmin={isAdmin}
                  onEdit={() => openModal(item)}
                  onDelete={() => {
                    removeCorrelation.reset();
                    setDeleteId(item.id);
                  }}
                />
              ))}
            </ul>
            <Pagination
              currentPage={page}
              totalPages={data.lastPage}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <MarketCorrelationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
        editingCorrelation={editing}
        formData={formData}
        setFormData={setFormData}
        instruments={instruments}
        error={
          saveCorrelation.error &&
          getApiErrorMessage(
            saveCorrelation.error,
            "Korelacija nije sačuvana. Pokušajte ponovo.",
          )
        }
      />

      <ConfirmModal
        isOpen={!!deleteId}
        title="Brisanje korelacije"
        message="Da li ste sigurni da želite da obrišete ovu korelaciju? Ova akcija se ne može opozvati."
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (!deleteId) return;
          removeCorrelation.mutate(deleteId, {
            onSettled: () => setDeleteId(null),
          });
        }}
        isLoading={removeCorrelation.isPending}
      />
    </div>
  );
}
