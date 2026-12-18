"use client";

import React, { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { ErrorScreen } from "@/components/ui/ErrorScreen";
import { Button } from "@/components/ui/Button";
import { ArrowLeft, Calculator } from "lucide-react";
import { useFinancialProductDetails } from "../hooks/useFinancialProductDetails";
import { useIndexRates } from "@/features/index-rates/hooks/useIndexRates";
import { FinancialProductDetailsView } from "../components/FinancialProductDetailsView";
import { useAuth } from "@/context/AuthContext";

export default function ProductDetailsView() {
  const params = useParams();
  const router = useRouter();
  const financeId = params.financeId as string;
  const assetId = params.assetId as string;

  const { user } = useAuth();
  const isAdminUser = user?.role === "admin";

  const {
    product,
    loading: productLoading,
    error: productError,
    fetchProductById,
    updateProduct,
  } = useFinancialProductDetails();

  const {
    rates: indexRates,
    loading: ratesLoading,
    error: ratesError,
    fetchRates,
  } = useIndexRates();

  useEffect(() => {
    if (financeId) {
      fetchProductById(financeId);
    }
    fetchRates();
  }, [financeId, fetchProductById, fetchRates]);

  const isLoading = productLoading || ratesLoading;
  const currentError = productError || ratesError;

  if (isLoading) {
    return <LoadingScreen message="Učitavanje podataka..." />;
  }

  if (currentError) {
    return (
      <ErrorScreen
        error={currentError}
        onAction={() => router.back()}
        title="Greška pri učitavanju"
        actionLabel="Nazad"
      />
    );
  }

  if (!product) {
    return null;
  }

  const handleCreateSimulation = () => {
    router.push(
      `/dashboard/portfolios?assetId=${assetId}&financeId=${financeId}`,
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.back()}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 border border-slate-200 shadow-2xs"
          >
            <ArrowLeft className="w-4 h-4" />
            Nazad
          </Button>

          {/* Dugme se prikazuje samo ako je assetId prisutan u ruti */}
          {assetId && (
            <Button
              onClick={handleCreateSimulation}
              className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold shadow-xs"
            >
              <Calculator className="w-4 h-4" />
              Kreiraj simulaciju
            </Button>
          )}
        </div>

        <FinancialProductDetailsView
          initialProduct={product}
          indexRates={indexRates}
          isAdmin={isAdminUser}
          onUpdate={isAdminUser ? updateProduct : undefined}
        />
      </div>
    </div>
  );
}
