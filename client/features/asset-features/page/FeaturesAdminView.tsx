"use client";

import React, { useEffect, useState } from "react";
import { useFeatures } from "../hooks/useFeature";
import { CreateFeatureForm } from "../components/CreateFeatureForm";
import { FeatureList } from "../components/FeatureList";

export default function FeaturesAdminView() {
  const {
    features,
    setFeatures,
    error: hookError,
    fetchFeatures,
    createFeature,
    updateFeature,
    removeFeature,
  } = useFeatures();

  const [loadingList, setLoadingList] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoadingList(true);
      setErrorMessage(null);
      try {
        const data = await fetchFeatures();
        if (data) {
          setFeatures(data);
        }
      } catch (err: unknown) {
        const errorObj = err as { message?: string };
        setErrorMessage(
          errorObj.message || "Greška prilikom učitavanja karakteristika.",
        );
      } finally {
        setLoadingList(false);
      }
    };

    loadData();
  }, []);

  const handleCreateFeature = async (name: string, targetType: string) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);

      // Backend očekuje 'name' i 'category' (gde je category zapravo targetType: vehicle/property)
      await createFeature({ name, category: targetType });
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      setErrorMessage(errorObj.message || "Neuspešno kreiranje.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateFeature = async (
    id: string | number,
    newName: string,
    newTargetType: string,
  ) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);

      await updateFeature(id, { name: newName, category: newTargetType });
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      setErrorMessage(errorObj.message || "Neuspešna izmena.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteFeature = async (id: string | number) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);

      await removeFeature(id);
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      setErrorMessage(errorObj.message || "Neuspešno brisanje.");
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
            Upravljanje karakteristikama
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Definišite i administrirajte karakteristike koje se dodeljuju
            vozilima i objektima.
          </p>
        </div>

        {displayError && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm font-medium shadow-2xs">
            {displayError}
          </div>
        )}

        <CreateFeatureForm
          onCreateFeature={handleCreateFeature}
          loading={actionLoading}
        />

        {loadingList ? (
          <div className="bg-white rounded-xl border border-slate-200 text-center py-12 text-slate-600 text-sm font-medium shadow-2xs">
            Učitavanje karakteristika...
          </div>
        ) : (
          <FeatureList
            features={features}
            onUpdateFeature={handleUpdateFeature}
            onDeleteFeature={handleDeleteFeature}
            loading={actionLoading}
          />
        )}
      </div>
    </div>
  );
}
