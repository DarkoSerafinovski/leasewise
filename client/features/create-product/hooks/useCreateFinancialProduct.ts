import { useState } from "react";
import axios from "axios";
import { CreateFullProductDto } from "../../product-details/types/product-details-types";
import { api } from "@/lib/api";

export const useCreateFinancialProduct = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createProduct = async (dto: CreateFullProductDto) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post("/financial-products", dto);
      return response.data;
    } catch (err: unknown) {
      let message = "Došlo je do greške prilikom kreiranja proizvoda.";

      if (axios.isAxiosError(err)) {
        const responseData = err.response?.data as {
          message?: string | string[];
        };
        if (Array.isArray(responseData?.message)) {
          message = responseData.message.join(", ");
        } else if (typeof responseData?.message === "string") {
          message = responseData.message;
        } else if (err.message) {
          message = err.message;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    createProduct,
    loading,
    error,
  };
};
