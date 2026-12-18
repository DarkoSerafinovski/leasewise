"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { usePortfolios } from "../hooks/usePortfolios";
import { useInvestments } from "@/features/market-instruments/hooks/useInvestments";
import {
  CreateInvestmentPortfolioDto,
  InvestmentPortfolioResponse,
} from "../types/Portfolios";
import { PortfolioHeader } from "../components/PortfolioHeader";
import { PortfolioCard } from "../components/PortfolioCard";
import { PortfolioModal } from "../components/PortfolioModal";
import { SimulationModal } from "@/features/simulation-result/components/SimulationModal";

export default function InvestmentsPortfolioView() {
  const searchParams = useSearchParams();
  const assetId = searchParams.get("assetId");
  const financeId = searchParams.get("financeId");

  const isSimulationMode = Boolean(assetId && financeId);

  const {
    portfolios,
    loading,
    error,
    fetchPortfolios,
    createPortfolio,
    updatePortfolio,
    activatePortfolio,
  } = usePortfolios();

  const { instruments, fetchInstruments } = useInvestments();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPortfolio, setSelectedPortfolio] =
    useState<InvestmentPortfolioResponse | null>(null);

  const [isSimulationModalOpen, setIsSimulationModalOpen] = useState(false);
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    fetchPortfolios();
    fetchInstruments();
  }, []);

  const handleOpenCreate = () => {
    setSelectedPortfolio(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (portfolio: InvestmentPortfolioResponse) => {
    setSelectedPortfolio(portfolio);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (dto: CreateInvestmentPortfolioDto) => {
    if (selectedPortfolio) {
      await updatePortfolio(selectedPortfolio.id, dto);
    } else {
      await createPortfolio(dto);
    }
  };

  const handleSelectPortfolioForSimulation = (portfolioId: string) => {
    console.log(portfolioId);
    setSelectedPortfolioId(portfolioId);
    setIsSimulationModalOpen(true);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 text-slate-900">
      {isSimulationMode && (
        <div className="p-4 bg-cyan-50 border border-cyan-200 text-cyan-800 rounded-xl text-sm font-medium flex items-center justify-between shadow-2xs">
          <span>
            Izaberite portfolio koji želite da koristite za simulaciju.
          </span>
        </div>
      )}

      <PortfolioHeader
        openCreate={handleOpenCreate}
        isSimulationMode={isSimulationMode}
      />

      {error && (
        <div className="p-4 mb-4 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {loading && portfolios.length === 0 ? (
        <p className="text-center py-8 text-sm font-medium text-slate-500">
          Učitavanje portfolija...
        </p>
      ) : portfolios.length === 0 ? (
        <div className="text-center py-12 bg-white border-2 border-dashed rounded-2xl border-slate-200 shadow-2xs">
          <p className="text-sm font-medium text-slate-500">
            Nemate kreiranih portfolija.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolios.map((portfolio) => (
            <PortfolioCard
              key={portfolio.id}
              portfolio={portfolio}
              onEdit={handleOpenEdit}
              onToggleActive={activatePortfolio}
              isSimulationMode={isSimulationMode}
              onSelectForSimulation={handleSelectPortfolioForSimulation}
            />
          ))}
        </div>
      )}

      <PortfolioModal
        key={selectedPortfolio?.id || "new"}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={selectedPortfolio}
        instruments={instruments}
      />

      <SimulationModal
        isOpen={isSimulationModalOpen}
        onClose={() => setIsSimulationModalOpen(false)}
        assetId={assetId}
        financeId={financeId}
        portfolioId={selectedPortfolioId}
      />
    </div>
  );
}
