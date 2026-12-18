"use client";

import React, { useEffect, useState } from "react";
import { useSimulation } from "@/features/simulation-result/hooks/useSimulation";
import { Pagination } from "@/components/ui/Pagination";
import { SimulationCard } from "../components/SimulationCard";

export const SimulationsView: React.FC = () => {
  const { simulations, pagination, fetchUserSimulations, loading, error } =
    useSimulation();

  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    fetchUserSimulations();
  }, [page]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-6 gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Moje simulacije
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Pregled svih kreiranih finansijskih simulacija i procena imovine.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm font-medium text-rose-700">
            <span>{error}</span>
          </div>
        )}

        {loading && (!simulations || simulations.length === 0) && (
          <div className="text-center py-12 text-sm font-medium text-slate-500">
            Učitavanje simulacija...
          </div>
        )}

        {simulations && simulations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {simulations.map((item) => (
              <SimulationCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          !loading && (
            <div className="text-center py-16 space-y-3 bg-white border border-slate-200 rounded-2xl shadow-2xs">
              <p className="text-sm font-medium text-slate-500">
                Nema sačuvanih simulacija.
              </p>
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
