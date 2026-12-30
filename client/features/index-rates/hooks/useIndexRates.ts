import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import axios from "axios";

export interface IndexRate {
  id: string;
  name: string;
  current_value: number | string;
  last_updated: string;
  /** `GGGG-MM`, kada je preuzeta sa ECB-a; `null` kod ručnog unosa. */
  source_period?: string | null;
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

  return {
    rates,
    loading,
    error,
    fetchRates,
  };
};
