"use client";

import React, { useEffect } from "react";

import { useAssets } from "../hooks/useAssets";
import { AssetList } from "../components/AssetList";
import { AssetFilterBar } from "../components/AssetFilterBar";
import { Pagination } from "@/components/ui/Pagination";
import { AssetType } from "../types/assets";
import { useRouter } from "next/navigation";

export default function AssetsCatalogView() {
  const {
    assets,
    meta,
    loading,
    error,
    filters,
    fetchAssets,
    updateFilters,
    resetFilters,
  } = useAssets();

  useEffect(() => {
    fetchAssets();
  }, []);

  const router = useRouter();

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= meta.lastPage) {
      updateFilters({ page: newPage });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-6 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Katalog imovine
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Globalna baza objekata (nekretnine i vozila) za finansijske
              simulacije arbitraže.
            </p>
          </div>
        </div>
        {/* Filter bar komponenta */}

        <AssetFilterBar
          filters={filters}
          onFilterChange={(key, value) => {
            updateFilters({ [key]: value });

            const nextFilters = {
              ...filters,
              [key]: value,
              page: key !== "page" ? 1 : filters.page,
            };
            fetchAssets(nextFilters);
          }}
          onReset={(category: AssetType | undefined) => {
            resetFilters(category);
            fetchAssets({
              page: 1,
              per_page: 9,
              sortBy: "base_price",
              sortOrder: "DESC",
              type: category,
            });
          }}
        />
        <AssetList
          assets={assets}
          loading={loading}
          error={error}
          onSelectAsset={(id) => {
            router.push(`/assets/${id}`);
          }}
        />
        <Pagination
          currentPage={meta.page}
          totalPages={meta.lastPage}
          onPageChange={handlePageChange}
        />
      </div>
    </div>
  );
}
