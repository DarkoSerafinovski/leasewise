"use client";

import { useState, useCallback } from "react";
import {
  FinancialProductDetails,
  UpdateFullProductDto,
} from "../types/product-details-types";
import { api } from "@/lib/api";
import axios from "axios";

export function useFinancialProductDetails() {
  const [product, setProduct] = useState<FinancialProductDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProductById = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<FinancialProductDetails>(
        `/financial-products/${id}`,
      );
      setProduct(response.data);
    } catch (err: unknown) {
      console.error("Detaljna greška pri učitavanju proizvoda:", err);

      const errorMessage =
        err instanceof Error
          ? err.message
          : "Neuspešno učitavanje detalja finansijskog proizvoda.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateProduct = useCallback(
    async (id: string, dto: UpdateFullProductDto) => {
      console.log(dto);
      setLoading(true);
      setError(null);
      try {
        const response = await api.patch<FinancialProductDetails>(
          `/financial-products/${id}`,
          dto,
        );
        setProduct(response.data);
        return response.data;
      } catch (err: unknown) {
        console.error("Greška pri ažuriranju proizvoda:", err);

        let errorMessage = "Neuspešno čuvanje izmena na proizvodu.";
        if (axios.isAxiosError(err)) {
          errorMessage = err.response?.data?.message || errorMessage;
        } else if (err instanceof Error) {
          errorMessage = err.message;
        }

        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  return {
    product,
    loading,
    error,
    fetchProductById,
    updateProduct,
  };
}
