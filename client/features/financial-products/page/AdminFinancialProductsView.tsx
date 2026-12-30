"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";

import { Pagination } from "@/components/ui/Pagination";
import {
  AdminPage,
  EmptyBlock,
  FilterPanel,
  LoadingBlock,
} from "@/features/admin/components/admin-ui";
import { useProviders } from "@/features/providers/hooks/useProviders";
import { useAdminFinancialProducts } from "../hooks/useAdminFinancialProducts";
import { AdminProductFilters } from "../types/financialProductsTypes";
import { FinancialProductFilterBar } from "../components/FinancialProductFilterBar";
import { FinancialProductCard } from "../components/FinancialProductCard";

const ITEMS_PER_PAGE = 9;

export default function AdminFinancialProductsView() {
  const {
    products: allProducts,
    loading,
    error,
    fetchProducts,
  } = useAdminFinancialProducts();
  // Stambeni krediti su samo za nekretnine, koje su trenutno sakrivene.
  const products = useMemo(
    () => allProducts.filter((product) => product.product_type !== "MORTGAGE"),
    [allProducts],
  );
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
    <AdminPage
      title="Finansijski proizvodi"
      lead="Krediti i lizing svih provajdera. Korisnici vide samo aktivne."
      error={error}
      action={
        <Link
          href="/admin/financial-products/create"
          className="inline-flex h-12 items-center bg-primary px-6 font-bold text-primary-foreground hover:bg-primary-hover"
        >
          Nov proizvod
        </Link>
      }
    >
      <FilterPanel>
        <FinancialProductFilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          providers={providers}
        />
      </FilterPanel>

      {loading && <LoadingBlock />}
      {!loading && !error && products.length === 0 && (
        <EmptyBlock>Nijedan proizvod ne odgovara filterima.</EmptyBlock>
      )}
      {!loading && products.length > 0 && (
        <div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {paginatedProducts.map((product) => (
              <FinancialProductCard
                key={product.id}
                product={product}
                href={`/admin/financial-products/${product.id}`}
              />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}
    </AdminPage>
  );
}
