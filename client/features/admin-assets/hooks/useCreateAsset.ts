import { useState } from "react";
import { api } from "@/lib/api";
import { AssetFormData } from "../types/asset.types";
import axios from "axios";

export const useCreateAsset = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const createAsset = async (formData: AssetFormData) => {
    setLoading(true);
    setError(null);
    try {
      console.log("Pocetak");
      const response = await api.post("/assets/create", formData);
      return response.data;
    } catch (err: unknown) {
      let message = "Došlo je do greške prilikom kreiranja imovine.";

      if (axios.isAxiosError(err)) {
        console.error(
          "Backend validaciona greška (response.data):",
          err.response?.data,
        );
        const rawMessage = err.response?.data?.message;
        message =
          (Array.isArray(rawMessage) ? rawMessage[0] : rawMessage) ||
          err.message ||
          message;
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
    createAsset,
    loading,
    error,
  };
};
