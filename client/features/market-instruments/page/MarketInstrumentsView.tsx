"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { UserRole, useAuth } from "@/context/AuthContext";
import {
  AdminPage,
  EmptyBlock,
  FilterPanel,
  LoadingBlock,
} from "@/features/admin/components/admin-ui";
import { useInvestments } from "../hooks/useInvestments";
import {
  CreateFullInstrumentDto,
  MarketInstrumentResponse,
} from "../types/Investments";
import MarketInstrumentsTable from "../components/MarketInstrumentsTable";
import { InstrumentDetailsModal } from "../components/InstrumentDetailsModal";
import MarketInstrumentModal from "../components/MarketInstrumentModal";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { ASSET_CLASS_LABELS } from "@/lib/format";

const PAGE_SIZE = 20;

export default function MarketInstrumentsView() {
  const { user } = useAuth();
  const {
    instruments,
    loading,
    error,
    clearError,
    fetchInstruments,
    createInstrument,
    updateInstrument,
    deleteInstrument,
  } = useInvestments();

  const [search, setSearch] = useState("");
  const [assetClass, setAssetClass] = useState("");
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<MarketInstrumentResponse | null>(
    null,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewed, setViewed] = useState<MarketInstrumentResponse | null>(null);
  const [editingInstrument, setEditingInstrument] =
    useState<MarketInstrumentResponse | null>(null);

  const [formData, setFormData] = useState<CreateFullInstrumentDto>({
    ticker: "",
    name: "",
    asset_class: "EQUITY",
    expense_ratio_pct: 0,
    yields: {
      avg_yield_5y: 0,
      avg_yield_10y: 0,
      avg_yield_20y: 0,
      standard_deviation: 0,
      worst_year_drawdown: 0,
    },
  });

  useEffect(() => {
    fetchInstruments();
  }, []);

  const term = search.trim().toLowerCase();
  const visibleInstruments = instruments.filter(
    (item) =>
      (!assetClass || item.asset_class === assetClass) &&
      `${item.ticker} ${item.name}`.toLowerCase().includes(term),
  );

  const totalPages = Math.max(
    1,
    Math.ceil(visibleInstruments.length / PAGE_SIZE),
  );
  // Posle brisanja poslednjeg reda na strani prelazi se na prethodnu.
  const currentPage = Math.min(page, totalPages);
  const pageInstruments = visibleInstruments.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const handleOpenCreateModal = () => {
    setEditingInstrument(null);
    setFormData({
      ticker: "",
      name: "",
      asset_class: "EQUITY",
      expense_ratio_pct: 0,
      yields: {
        avg_yield_5y: 0,
        avg_yield_10y: 0,
        avg_yield_20y: 0,
        standard_deviation: 0,
        worst_year_drawdown: 0,
      },
    });
    clearError();
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: MarketInstrumentResponse) => {
    setEditingInstrument(item);
    setFormData({
      ticker: item.ticker,
      name: item.name,
      asset_class: item.asset_class,
      expense_ratio_pct: item.expense_ratio_pct,
      yields: item.yields
        ? {
            avg_yield_5y: item.yields.avg_yield_5y,
            avg_yield_10y: item.yields.avg_yield_10y,
            avg_yield_20y: item.yields.avg_yield_20y,
            standard_deviation: item.yields.standard_deviation,
            worst_year_drawdown: item.yields.worst_year_drawdown,
          }
        : undefined,
    });
    clearError();
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let success = false;

    // Kreiramo ravnu (flat) strukturu koja tačno odgovara CreateFullInstrumentDto-u na bekendu
    const payload = {
      ticker: formData.ticker,
      name: formData.name,
      asset_class: formData.asset_class,
      expense_ratio_pct: Number(formData.expense_ratio_pct || 0),
      avg_yield_5y: Number(formData.yields?.avg_yield_5y || 0),
      avg_yield_10y: Number(formData.yields?.avg_yield_10y || 0),
      avg_yield_20y: Number(formData.yields?.avg_yield_20y || 0),
      standard_deviation: Number(formData.yields?.standard_deviation || 0),
      worst_year_drawdown: Number(formData.yields?.worst_year_drawdown || 0),
    };

    if (editingInstrument) {
      success = await updateInstrument(editingInstrument.id, payload);
    } else {
      success = await createInstrument(payload);
    }

    if (success) {
      setIsModalOpen(false);
      fetchInstruments();
    }
  };

  const handleConfirmDelete = async () => {
    if (toDelete && (await deleteInstrument(toDelete.id))) setToDelete(null);
  };

  const isAdmin = user?.role === UserRole.ADMIN;

  return (
    <AdminPage
      title="Tržišni instrumenti"
      lead="Prinosi su prosečni godišnji, u evrima. Ako instrument nema toliko dugu istoriju, računaju se od početka dostupnih podataka."
      error={isModalOpen || toDelete ? null : error}
      action={
        isAdmin && (
          <Button onClick={handleOpenCreateModal}>Nov instrument</Button>
        )
      }
    >
      <FilterPanel>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Pretraga"
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Oznaka ili naziv"
          />
          <Select
            label="Klasa"
            value={assetClass}
            onChange={(e) => {
              setAssetClass(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "", label: "Sve" },
              ...Object.entries(ASSET_CLASS_LABELS).map(([value, label]) => ({
                value,
                label,
              })),
            ]}
          />
        </div>
      </FilterPanel>

      {loading && instruments.length === 0 && <LoadingBlock />}
      {!loading && !error && visibleInstruments.length === 0 && (
        <EmptyBlock>Nijedan instrument ne odgovara filterima.</EmptyBlock>
      )}
      {visibleInstruments.length > 0 && (
        <div>
          <MarketInstrumentsTable
            instruments={pageInstruments}
            isAdmin={isAdmin}
            onView={setViewed}
            onEdit={handleOpenEditModal}
            onDelete={(item) => {
              clearError();
              setToDelete(item);
            }}
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      {isModalOpen && (
        <MarketInstrumentModal
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleSubmit}
          editingInstrument={editingInstrument}
          error={error}
          isSaving={loading}
          formData={formData}
          setFormData={setFormData}
        />
      )}

      {viewed && (
        <InstrumentDetailsModal
          instrument={viewed}
          onClose={() => setViewed(null)}
        />
      )}

      <ConfirmModal
        isOpen={!!toDelete}
        title="Brisanje"
        message={`„${toDelete?.name}“ će biti trajno obrisan. Ovo ne može da se opozove.`}
        error={error}
        onClose={() => setToDelete(null)}
        onConfirm={handleConfirmDelete}
        isLoading={loading}
      />
    </AdminPage>
  );
}
