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

  // 2. Kreiranje nove kategorije amortizacije
  const createCategory = async (dto: {
    category_name: string;
    year_1_pct: number;
    annual_avg_pct: number;
    is_appreciation: boolean;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/market/categories", dto);
      setCategories((prev) => [...prev, response.data]);
      return response.data;
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom kreiranja kategorije amortizacije.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  // 3. Izmena postojeće kategorije amortizacije
  const updateCategory = async (
    id: number,
    dto: {
      category_name?: string;
      year_1_pct?: number;
      annual_avg_pct?: number;
      is_appreciation?: boolean;
    },
  ) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.patch(`/market/categories/${id}`, dto);
      setCategories((prev) =>
        prev.map((item) => (item.id === id ? response.data : item)),
      );
      return response.data;
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom izmene kategorije amortizacije.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  // 4. Brisanje kategorije amortizacije
  const removeCategory = async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/market/categories/${id}`);
      setCategories((prev) => prev.filter((item) => item.id !== id));
    } catch (err: unknown) {
      const errorObj = err as ApiErrorResponse;
      const rawMessage = errorObj.response?.data?.message;
      const message =
        (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
        errorObj.message ||
        "Greška prilikom brisanja kategorije amortizacije.";
      setError(message);
      throw new Error(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    categories,
    setCategories,
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    removeCategory,
  };
};
