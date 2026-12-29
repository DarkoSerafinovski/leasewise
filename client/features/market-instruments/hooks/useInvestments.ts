import { useState } from "react";
import {
  CreateFullInstrumentDto,
  MarketInstrumentResponse,
} from "../types/Investments";
import { api } from "@/lib/api";

export const useInvestments = () => {
  const [instruments, setInstruments] = useState<MarketInstrumentResponse[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInstruments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/investments");
      setInstruments(response.data);
    } catch (err: unknown) {
      let message = "Greška prilikom učitavanja instrumenata.";
      if (typeof err === "object" && err !== null && "response" in err) {
        const errorResponse = err.response as { data?: { message?: string } };
        message = errorResponse?.data?.message || message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const createInstrument = async (
    dto: CreateFullInstrumentDto,
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);

    try {
      await api.post("/investments/full", dto);
      await fetchInstruments();
      return true;
    } catch (err: unknown) {
      let message = "Greška prilikom kreiranja instrumenta.";
      if (typeof err === "object" && err !== null && "response" in err) {
        const errorResponse = err.response as { data?: { message?: string } };
        message = errorResponse?.data?.message || message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateInstrument = async (
    id: string,
    dto: Partial<CreateFullInstrumentDto>,
  ): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await api.patch(`/investments/${id}`, dto);
      await fetchInstruments();
      return true;
    } catch (err: unknown) {
      let message = "Greška prilikom ažuriranja instrumenta.";
      if (typeof err === "object" && err !== null && "response" in err) {
        const errorResponse = err.response as { data?: { message?: string } };
        message = errorResponse?.data?.message || message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteInstrument = async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/investments/${id}`);
      setInstruments((prev) => prev.filter((item) => item.id !== id));
      return true;
    } catch (err: unknown) {
      let message = "Greška prilikom brisanja instrumenta.";
      if (typeof err === "object" && err !== null && "response" in err) {
        const errorResponse = err.response as { data?: { message?: string } };
        message = errorResponse?.data?.message || message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      setError(message);
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    instruments,
    loading,
    error,
    clearError: () => setError(null),
    fetchInstruments,
    createInstrument,
    updateInstrument,
    deleteInstrument,
  };
};
