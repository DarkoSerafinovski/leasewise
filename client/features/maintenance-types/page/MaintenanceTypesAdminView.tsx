"use client";

import React, { useEffect, useState } from "react";
import { useMaintenanceTypes } from "../hooks/useMaintenances";
import { CreateMaintenanceTypeForm } from "../components/CreateMaintenanceTypeForm";
import { MaintenanceTypeList } from "../components/MaintenanceTypeList";

export default function MaintenanceTypesAdminView() {
  const {
    types,
    setTypes,
    error: hookError,
    fetchTypes,
    addType,
    updateType,
    removeType,
  } = useMaintenanceTypes();

  const [loadingList, setLoadingList] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      setLoadingList(true);
      setErrorMessage(null);
      try {
        const data = await fetchTypes();
        if (data) {
          setTypes(data);
        }
      } catch (err: unknown) {
        const errorObj = err as { message?: string };
        setErrorMessage(
          errorObj.message || "Greška prilikom učitavanja tipova održavanja.",
        );
      } finally {
        setLoadingList(false);
      }
    };

    loadData();
  }, []);

  const handleAddType = async (dto: {
    name: string;
    target_type: string;
    description?: string;
  }) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);
      await addType(dto);
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      setErrorMessage(
        errorObj.message || "Neuspešno kreiranje tipa održavanja.",
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateType = async (
    id: string | number,
    dto: { name?: string; target_type?: string; description?: string },
  ) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);
      await updateType(id, dto);
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      setErrorMessage(errorObj.message || "Neuspešna izmena tipa održavanja.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteType = async (id: string | number) => {
    try {
      setActionLoading(true);
      setErrorMessage(null);
      await removeType(id);
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      setErrorMessage(
        errorObj.message || "Neuspešno brisanje tipa održavanja.",
      );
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
            Upravljanje šifarnikom održavanja
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Definišite i administrirajte vrste troškova i servisiranja za vozila
            i objekte.
          </p>
        </div>

        {displayError && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm font-medium shadow-2xs">
            {displayError}
          </div>
        )}

        <CreateMaintenanceTypeForm
          onAddType={handleAddType}
          loading={actionLoading}
        />

        {loadingList ? (
          <div className="bg-white rounded-xl border border-slate-200 text-center py-12 text-slate-600 text-sm font-medium shadow-2xs">
            Učitavanje šifarnika održavanja...
          </div>
        ) : (
          <MaintenanceTypeList
            types={types}
            onUpdateType={handleUpdateType}
            onDeleteType={handleDeleteType}
            loading={actionLoading}
          />
        )}
      </div>
    </div>
  );
}
