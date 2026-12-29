import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CreateSimulationDto, SimulationResultData } from "../types/Simulation";
import { queryKeys } from "@/lib/query-keys";
import { api } from "@/lib/api";
import axios from "axios";

interface BackendErrorResponse {
  message?: string | string[];
  error?: string;
  statusCode?: number;
}

export function useSimulation() {
  const [loading, setLoading] = useState<boolean>(false);
  const [isAiExporting, setIsAiExporting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [financedResult, setFinancedResult] =
    useState<SimulationResultData | null>(null);
  const [selfFundingResult, setSelfFundingResult] =
    useState<SimulationResultData | null>(null);
  const queryClient = useQueryClient();

  const runFinancedSimulation = async (dto: CreateSimulationDto) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post("/simulations/financed", dto);

      const json = response.data;

      setFinancedResult(json);
      return json;
    } catch (err: unknown) {
      let errorMessage = "Došlo je do greške prilikom generisanja simulacije.";

      if (axios.isAxiosError(err)) {
        const serverError = err.response?.data as BackendErrorResponse;
        const backendMessage = serverError?.message;

        if (Array.isArray(backendMessage)) {
          errorMessage = backendMessage.join(", ");
        } else if (typeof backendMessage === "string") {
          errorMessage = backendMessage;
        } else if (err.message) {
          errorMessage = err.message;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const runSelfFundingSimulation = async (dto: CreateSimulationDto) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post("/simulations/self-funding", dto);
      const json = response.data;

      const data = json.success !== undefined ? json.data : json;

      setSelfFundingResult(data);
      return data;
    } catch (err: unknown) {
      let errorMessage = "Došlo je do greške prilikom generisanja simulacije.";

      if (axios.isAxiosError(err)) {
        const serverError = err.response?.data as BackendErrorResponse;
        const backendMessage = serverError?.message;

        if (Array.isArray(backendMessage)) {
          errorMessage = backendMessage.join(", ");
        } else if (typeof backendMessage === "string") {
          errorMessage = backendMessage;
        } else if (err.message) {
          errorMessage = err.message;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const saveSimulation = async (dto: CreateSimulationDto) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post("/simulations/save", dto);
      const json = response.data;

      if (json.success) {
        // Lista simulacija i dashboard se osvežavaju posle čuvanja.
        await queryClient.invalidateQueries({
          queryKey: queryKeys.simulations.all,
        });
        return true;
      } else {
        throw new Error("Server nije uspeo da sačuva simulaciju.");
      }
    } catch (err: unknown) {
      let errorMessage = "Došlo je do greške prilikom generisanja simulacije.";

      if (axios.isAxiosError(err)) {
        const serverError = err.response?.data as BackendErrorResponse;
        const backendMessage = serverError?.message;

        if (Array.isArray(backendMessage)) {
          errorMessage = backendMessage.join(", ");
        } else if (typeof backendMessage === "string") {
          errorMessage = backendMessage;
        } else if (err.message) {
          errorMessage = err.message;
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const exportSimulationPdf = async (
    id: string,
    customName = "Izvestaj_Simulacije",
  ) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get(`/simulations/${id}/pdf`, {
        responseType: "blob",
        params: { title: customName },
      });

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${customName}.pdf`);
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      return true;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Došlo je do greške prilikom generisanja PDF izveštaja.";
      setError(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const exportAiSimulationPdf = async (
    id: string,
    customName = "LeaseWise_AI_Izvestaj",
  ) => {
    setIsAiExporting(true);
    setError(null);

    try {
      const response = await api.get(`/simulations/${id}/export-ai-pdf`, {
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${customName}.pdf`);
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      return true;
    } catch (err: unknown) {
      let errorMessage =
        "Došlo je do greške prilikom generisanja AI PDF izveštaja.";

      if (axios.isAxiosError(err)) {
        if (err.response?.status === 503) {
          errorMessage =
            "AI servis je trenutno preopterećen usled velike posećenosti. Molimo vas pokušajte ponovo za nekoliko trenutaka.";
        } else if (err.response?.data) {
          try {
            // Pošto je responseType 'blob', backend error JSON stiže kao Blob, pa ga pretvaramo u tekst
            const textData = await err.response.data.text();
            const parsedData = JSON.parse(textData);
            if (parsedData?.message) {
              errorMessage = Array.isArray(parsedData.message)
                ? parsedData.message.join(", ")
                : parsedData.message;
            }
          } catch {
            // Ako JSON parsing ne uspe, ostaje podrazumevana poruka
          }
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }

      setError(errorMessage);
      return null;
    } finally {
      setIsAiExporting(false);
    }
  };

  return {
    runFinancedSimulation,
    runSelfFundingSimulation,
    saveSimulation,
    exportSimulationPdf,
    exportAiSimulationPdf,
    financedResult,
    selfFundingResult,
    loading,
    isAiExporting,
    error,
  };
}
