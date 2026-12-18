"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { Pagination } from "@/components/ui/Pagination";
import { useProviders } from "@/features/providers/hooks/useProviders";
import { useAdminFinancialProducts } from "../hooks/useAdminFinancialProducts";
import { AdminProductFilters } from "../types/financialProductsTypes";
import { FinancialProductFilterBar } from "../components/FinancialProductFilterBar";
import { FinancialProductCard } from "../components/FinancialProductCard";

const ITEMS_PER_PAGE = 9;

export default function AdminFinancialProductsView() {
  const { products, loading, error, fetchProducts } =
    useAdminFinancialProducts();
  const { providers, fetchProviders } = useProviders();

  const [filters, setFilters] = useState<AdminProductFilters>({});
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    fetchProviders();
  }, [fetchProviders]);

  useEffect(() => {
    fetchProducts(filters);
  }, [filters]);

  const totalPages = Math.ceil(products.length / ITEMS_PER_PAGE);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return products.slice(start, start + ITEMS_PER_PAGE);
  }, [products, currentPage]);

  const handleFilterChange = (newFilters: AdminProductFilters) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Finansijski proizvodi
            </h1>
            <p className="text-sm text-slate-600">
              Upravljanje i pregled svih aktivnih i neaktivnih finansijskih
              proizvoda u sistemu.
            </p>
          </div>

          <Link
            href="/admin/financial-products/create"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-700 transition-colors shadow-xs self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Kreiraj proizvod
          </Link>
        </div>

        <FinancialProductFilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          providers={providers}
        />

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium shadow-2xs">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-64 rounded-2xl bg-white border border-slate-200 animate-pulse shadow-2xs"
              />
            ))}
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <p className="text-slate-600 text-sm font-medium">
              Nema pronađenih finansijskih proizvoda za izabrane filtere.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {paginatedProducts.map((product) => (
                <FinancialProductCard
                  key={product.id}
                  product={product}
                  inCatalog={false}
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
    </div>
  );
}
