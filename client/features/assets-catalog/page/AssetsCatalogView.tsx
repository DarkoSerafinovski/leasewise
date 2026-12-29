"use client";

import { useState } from "react";
import { Pagination } from "@/components/ui/Pagination";
import { getApiErrorMessage } from "@/lib/api-error";
import { EMPTY_FILTERS, hasActiveFilters } from "../catalog-filters";
import { AssetList } from "../components/AssetList";
import { CatalogFilterBar } from "../components/CatalogFilterBar";
import { useVehicleCatalog } from "../hooks/useVehicles";

const formatCount = (count: number) =>
  `${count} ${count % 10 === 1 && count % 100 !== 11 ? "vozilo" : "vozila"}`;

export default function AssetsCatalogView() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const { data, error, isPending } = useVehicleCatalog(filters, page);

  const changeFilters = (next: typeof filters) => {
    setFilters(next);
    setPage(1);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-4xl leading-none font-extrabold tracking-tight sm:text-5xl">
          Katalog vozila
        </h1>
        <p className="mt-3 text-lg text-subtle">
          Izaberite vozilo, pa pokrenite simulaciju finansiranja.
        </p>
      </div>

      <CatalogFilterBar filters={filters} onChange={changeFilters} />

      <div className="flex min-h-11 items-center justify-between gap-4 border-t-2 border-foreground pt-3">
        <p className="text-xl font-extrabold" aria-live="polite">
          {data && !error && formatCount(data.meta.total)}
        </p>
        {hasActiveFilters(filters) && (
          <button
            type="button"
            onClick={() =>
              changeFilters({ ...EMPTY_FILTERS, sort: filters.sort })
            }
            className="min-h-11 cursor-pointer font-semibold underline underline-offset-4"
          >
            Poništi filtere
          </button>
        )}
      </div>

      {error ? (
        <p className="border-2 border-danger p-5 font-semibold text-danger">
          {getApiErrorMessage(error, "Vozila trenutno nisu dostupna.")}
        </p>
      ) : data?.data.length === 0 ? (
        <p className="border-2 border-border p-8 text-lg">
          Nijedno vozilo ne odgovara izboru. Uklonite neki od filtera.
        </p>
      ) : (
        <>
          <AssetList assets={data?.data ?? []} isLoading={isPending} />
          {data && (
            <Pagination
              currentPage={page}
              totalPages={data.meta.lastPage}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
