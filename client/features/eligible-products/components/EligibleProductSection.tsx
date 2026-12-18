"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import { useEligibleProducts } from "../hooks/useEligibleProduct";
import {
  EligibleProductFilterValue,
  GetEligibleProductsFilterDto,
} from "../types/product";
import { EligibleProductsFilterBar } from "./EligibleProductsFilterBar";
import { FinancialProductCard } from "@/features/financial-products/components/FinancialProductCard";
import { useProviders } from "@/features/providers/hooks/useProviders";

interface EligibleProductsSectionProps {
  assetId: string;
}

const ITEMS_PER_PAGE = 6;

export function EligibleProductsSection({
  assetId,
}: EligibleProductsSectionProps) {
  const router = useRouter();
  const { products, loading, error, fetchEligibleProducts } =
    useEligibleProducts(assetId);
  const { providers, fetchProviders } = useProviders();

  const [filters, setFilters] = useState<GetEligibleProductsFilterDto>({});
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  const loadProducts = useCallback(() => {
    fetchEligibleProducts(filters);
  }, [fetchEligibleProducts, filters]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return products.slice(start, start + ITEMS_PER_PAGE);
  }, [products, currentPage]);

  const handleFilterChange = (
    key: keyof GetEligibleProductsFilterDto,
    value: EligibleProductFilterValue,
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleReset = () => {
    setFilters({});
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-lg font-bold text-white tracking-tight">
            Odgovarajući finansijski proizvodi
          </h2>
          <p className="text-xs text-slate-400">
            Pregledajte ponude banaka i lizing kuća koje odgovaraju
            specifikacijama ove imovine.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push(`/assets/${assetId}`)}
          className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-300 font-medium px-4 py-2.5 rounded-xl transition-all duration-200 border border-slate-800 text-xs w-fit cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-cyan-400" />
          <span>Nazad na asset</span>
        </button>
      </div>

      <EligibleProductsFilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
        providers={providers}
      />

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-slate-900/50 border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : paginatedProducts.length === 0 ? (
        <div className="text-center py-16 bg-[#0a0f1d] border border-slate-800/80 rounded-2xl">
          <p className="text-slate-400 text-sm font-medium">
            Nema pronađenih finansijskih proizvoda za izabrane filtere i ovu
            imovinu.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginatedProducts.map((product) => (
              <FinancialProductCard
                key={product.id}
                product={product}
                inCatalog={true}
                onSelect={() =>
                  router.push(`/assets/${assetId}/financing/${product.id}`)
                }
              />
            ))}
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
          />
        </>
      )}
    </div>
  );
}
