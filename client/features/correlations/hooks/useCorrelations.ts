import { api } from "@/lib/api";
import { useState } from "react";
import {
  CreateCorrelationDto,
  MarketCorrelationResponse,
} from "../types/Correlations";

function getErrorMessage(err: unknown, defaultMessage: string): string {
  if (typeof err === "object" && err !== null) {
    const errorObj = err as {
      response?: { data?: { message?: string | string[] } };
      message?: string;
    };

    const serverMessage = errorObj.response?.data?.message;
    if (serverMessage) {
      return Array.isArray(serverMessage)
        ? serverMessage.join(", ")
        : serverMessage;
    }

    if (typeof errorObj.message === "string") {
      return errorObj.message;
    }
  }
  return defaultMessage;
}

export function useCorrelations() {
  const [correlations, setCorrelations] = useState<MarketCorrelationResponse[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);

  const fetchCorrelations = async (pageNumber: number = 1) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get(
        `/investments/correlations?page=${pageNumber}`,
      );

      console.log(response.data.data);
      setCorrelations(response.data.data);
      setPage(response.data.page);
      setLastPage(response.data.lastPage);
      setTotal(response.data.total);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Greška prilikom učitavanja korelacija"));
    } finally {
      setLoading(false);
    }
  };

  const createCorrelation = async (
    dto: CreateCorrelationDto,
  ): Promise<boolean> => {
    setError(null);
    try {
      await api.post("/investments/correlations", dto);
      await fetchCorrelations(page);
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Greška pri kreiranju korelacije"));
      return false;
    }
  };

  const updateCorrelation = async (
    id: string,
    correlation_coefficient: number,
  ): Promise<boolean> => {
    setError(null);
    try {
      await api.patch(`/investments/correlations/${id}`, {
        correlation_coefficient,
      });
      await fetchCorrelations(page);
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Greška pri izmeni korelacije"));
      return false;
    }
  };

  const deleteCorrelation = async (id: string): Promise<boolean> => {
    setError(null);
    try {
      await api.delete(`/investments/correlations/${id}`);
      await fetchCorrelations(page);
      return true;
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Greška pri brisanju korelacije"));
      return false;
    }
  };

  return {
    correlations,
    loading,
    error,
    page,
    lastPage,
    total,
    fetchCorrelations,
    createCorrelation,
    updateCorrelation,
    deleteCorrelation,
  };
}
