import { useState } from "react";
import {
  CreateInvestmentPortfolioDto,
  InvestmentPortfolioResponse,
} from "../types/Portfolios";
import { api } from "@/lib/api";

interface ReturnProjectionBreakdown {
  [key: string]: any; // Prilagodi tačnom interfejsu za breakdown ako ga imaš
}

interface ReturnProjectionResult {
  expectedAnnualReturn: number;
  breakdown: ReturnProjectionBreakdown;
}

export function usePortfolios() {
  const [portfolios, setPortfolios] = useState<InvestmentPortfolioResponse[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ReturnProjectionResult | null>(null);

  const fetchPortfolios = async () => {
    try {
      setLoading(true);
      setError(null);
      const response =
        await api.get<InvestmentPortfolioResponse[]>("/portfolios/my");
      setPortfolios(response.data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Došlo je do neočekivane greške.");
      }
    } finally {
      setLoading(false);
    }
  };

  const createPortfolio = async (dto: CreateInvestmentPortfolioDto) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.post<InvestmentPortfolioResponse>(
        "/portfolios",
        dto,
      );
      setPortfolios((prev) => [...prev, response.data]);
      return response.data;
    } catch (err: unknown) {
      if (err instanceof Error) {
        throw err;
      }
      throw new Error("Greška pri kreiranju portfolija.");
    } finally {
      setLoading(false);
    }
  };

  const updatePortfolio = async (
    id: string,
    dto: Partial<CreateInvestmentPortfolioDto>,
  ) => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.patch<InvestmentPortfolioResponse>(
        `/portfolios/${id}`,
        dto,
      );
      setPortfolios((prev) =>
        prev.map((p) => (p.id === id ? response.data : p)),
      );
      return response.data;
    } catch (err: unknown) {
      if (err instanceof Error) {
        throw err;
      }
      throw new Error("Greška pri ažuriranju portfolija.");
    } finally {
      setLoading(false);
    }
  };

  const activatePortfolio = async (id: string) => {
    try {
      setError(null);
      const response = await api.patch<InvestmentPortfolioResponse>(
        `/portfolios/${id}/activate`,
      );
      setPortfolios((prev) =>
        prev.map((p) => (p.id === id ? response.data : p)),
      );
      return response.data;
    } catch (err: unknown) {
      if (err instanceof Error) {
        throw err;
      }
      throw new Error("Greška pri aktivaciji portfolija.");
    }
  };

  const fetchReturnProjection = async (portfolioId: string) => {
    if (!portfolioId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await api.get(
        `/investments/${portfolioId}/return-projection`,
      );

      console.log("ODGOVOR:", response.data.data.expectedAnnualReturn);
      const result = response.data.data || response;

      const expectedAnnualReturn = Number(result.expectedAnnualReturn || 0);
      const breakdown = result.breakdown || {};

      const formattedData: ReturnProjectionResult = {
        expectedAnnualReturn: Math.round(expectedAnnualReturn * 100) / 100,
        breakdown,
      };

      setData(formattedData);
      return formattedData;
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "Došlo je do neočekivane greške.";
      setError(errorMessage);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return {
    portfolios,
    loading,
    error,
    data,
    fetchPortfolios,
    createPortfolio,
    updatePortfolio,
    activatePortfolio,
    fetchReturnProjection,
  };
}
