"use client";

import React, { useEffect, useState } from "react";
import { useMarketDepreciation } from "../hooks/useMarket";
import { CreateMarketDepreciationForm } from "../components/CreateMarketDepreciationForm";
import { MarketDepreciationList } from "../components/MarketDepreciationList";

export default function MarketDepreciationAdminView() {
  const {
    categories,
    setCategories,
    error: hookError,
    fetchCategories,
    createCategory,
    updateCategory,
    removeCategory,
  } = useMarketDepreciation();

  const [loadingList, setLoadingList] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Učitavanje inicijalnih podataka pri montiranju komponente
  useEffect(() => {
    const loadData = async () => {
      setLoadingList(true);
      setErrorMessage(null);
      try {
        const data = await fetchCategories();
        if (data) {
          setCategories(data);
        }
      } catch (err: unknown) {
        const errorObj = err as { message?: string };
        setErrorMessage(
          errorObj.message ||
            "Greška prilikom učitavanja kategorija amortizacije.",
        );
      } finally {
        setLoadingList(false);
      }
    };

    loadData();
  }, []);

  // Kreiranje nove kategorije
  const handleCreateCategory = async (dto: {
    category_name: string;
    year_1_pct: number;
    annual_avg_pct: number;
    is_appreciation: boolean;
  }) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);
      await createCategory(dto);
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      setErrorMessage(errorObj.message || "Neuspešno kreiranje kategorije.");
    } finally {
      setActionLoading(false);
    }
  };

  // Izmena postojeće kategorije
  const handleUpdateCategory = async (
    id: number,
    dto: {
      category_name?: string;
      year_1_pct?: number;
      annual_avg_pct?: number;
      is_appreciation?: boolean;
    },
  ) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);
      await updateCategory(id, dto);
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      setErrorMessage(errorObj.message || "Neuspešna izmena kategorije.");
    } finally {
      setActionLoading(false);
    }
  };

  // Brisanje kategorije
  const handleDeleteCategory = async (id: number) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);
      await removeCategory(id);
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      setErrorMessage(errorObj.message || "Neuspešno brisanje kategorije.");
    } finally {
      setActionLoading(false);
    }
  };

  const displayError = errorMessage || hookError;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-5xl mx-auto p-6 space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Amortizacija i procena vrednosti imovine
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Definišite stope opadanja ili rasta vrednosti za vozila i objekte.
          </p>
        </div>

        {displayError && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm font-medium shadow-2xs">
            {displayError}
          </div>
        )}

        {/* Forma za unos nove kategorije */}
        <CreateMarketDepreciationForm
          onCreateCategory={handleCreateCategory}
          loading={actionLoading}
        />

        {/* Lista postojećih kategorija sa paginacijom */}
        {loadingList ? (
          <div className="bg-white rounded-xl border border-slate-200 text-center py-12 text-slate-600 text-sm font-medium shadow-2xs">
            Učitavanje kategorija amortizacije...
          </div>
        ) : (
          <MarketDepreciationList
            categories={categories}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
            loading={actionLoading}
          />
        )}
      </div>
    </div>
  );
}
