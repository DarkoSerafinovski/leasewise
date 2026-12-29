"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { MarketCategory } from "@/features/edit-asset/types/features";

interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string | string[];
    };
  };
  message?: string;
}

export const useMarketDepreciation = () => {
  const [categories, setCategories] = useState<MarketCategory[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Učitavanje svih kategorija (sa opcionim filterom)
  const fetchCategories = async (categoryFilter?: "vehicle" | "property") => {
    setLoading(true);
    setError(null);
    try {
      const query = categoryFilter ? `?category=${categoryFilter}` : "";
      const response = await api.get(`/market/categories${query}`);
      setCategories(response.data);
      return response.data;
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom učitavanja kategorija amortizacije.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    categories,
    loading,
    error,
    fetchCategories,
  };
};
