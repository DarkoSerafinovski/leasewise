"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useUserSimulations } from "@/features/simulation-result/hooks/useSimulationQueries";
import { getApiErrorMessage } from "@/lib/api-error";
import { Pagination } from "@/components/ui/Pagination";
import { SimulationCard } from "../components/SimulationCard";

export const SimulationsView: React.FC = () => {
  const [page, setPage] = useState<number>(1);
  const simulationsQuery = useUserSimulations(page);
  const simulations = simulationsQuery.data?.data ?? [];
  const pagination = simulationsQuery.data?.meta ?? null;
  const loading = simulationsQuery.isPending;
  const error = simulationsQuery.error
    ? getApiErrorMessage(
        simulationsQuery.error,
        "Došlo je do greške prilikom učitavanja simulacija.",
      )
    : null;

  return (
    <div className="text-foreground">
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-border pb-6 gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground">
              Moje simulacije
            </h1>
            <p className="text-sm text-subtle mt-1">
              Razlika u odnosu na kupovinu za keš, za svaku sačuvanu simulaciju.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-danger-soft border border-danger-border p-4 text-sm font-medium text-danger">
            <span>{error}</span>
          </div>
        )}

        {loading && (!simulations || simulations.length === 0) && (
          <div className="text-center py-12 text-sm font-medium text-muted-foreground">
            Učitavanje simulacija...
          </div>
        )}

        {simulations && simulations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {simulations.map((item) => (
              <SimulationCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          !loading && (
            <div className="text-center py-16 space-y-3 bg-card border border-border rounded-2xl">
              <p className="text-lg font-bold">Još nemate simulacija</p>
              <p className="text-subtle">
                Izaberite vozilo i uporedite načine plaćanja.
              </p>
              <Link
                href="/assets"
                className="inline-flex h-12 items-center bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
              >
                Izaberite vozilo
              </Link>
            </div>
          )
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex justify-center pt-4">
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(newPage: number) => setPage(newPage)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
