import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import axios from "axios";

export interface IndexRate {
  id: string;
  name: string;
  current_value: number | string;
  last_updated: string;
}

export interface IndexRatePayload {
  name: string;
  current_value: number;
}

export const useIndexRates = () => {
  const [rates, setRates] = useState<IndexRate[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRates = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<IndexRate[]>("/index-rates");
      setRates(response.data);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Greška prilikom učitavanja referentnih stopa.",
        );
      } else {
        setError("Došlo je do neočekivane greške.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const createRate = async (payload: IndexRatePayload) => {
    const response = await api.post<IndexRate>("/index-rates", payload);
    setRates((prev) => [...prev, response.data]);
    return response.data;
  };

  const updateRate = async (id: string, payload: IndexRatePayload) => {
    const response = await api.patch<IndexRate>(`/index-rates/${id}`, payload);
    setRates((prev) =>
      prev.map((rate) => (rate.id === id ? response.data : rate)),
    );
    return response.data;
  };

  const deleteRate = async (id: string) => {
    await api.delete(`/index-rates/${id}`);
    setRates((prev) => prev.filter((rate) => rate.id !== id));
  };

  return {
    rates,
    loading,
    error,
    fetchRates,
    createRate,
    updateRate,
    deleteRate,
  };
};
