import { useState } from "react";
import {
  CreateSimulationDto,
  PaginationMeta,
  SimulationItemResponse,
  SimulationResultData,
  SimulationsListResponse,
} from "../types/Simulation";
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
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [simulations, setSimulations] = useState<SimulationItemResponse[]>([]);

  const [currentSimulation, setCurrentSimulation] =
    useState<SimulationItemResponse | null>(null);

  const runFinancedSimulation = async (dto: CreateSimulationDto) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.post("/simulations/financed", dto);

      const json = response.data;

      setFinancedResult(json);
      return json;
    } catch (err: unknown) {
      console.log(err);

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
      console.log(err);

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

    console.log(dto);

    try {
      const response = await api.post("/simulations/save", dto);
      const json = response.data;

      if (json.success) {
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

  const fetchUserSimulations = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get("/simulations");
      const json: SimulationsListResponse = response.data;

      setSimulations(json.data);
      setPagination(json.meta);
      return json.data;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Došlo je do greške prilikom učitavanja simulacija.";
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const fetchSimulationDetails = async (id: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.get(`/simulations/${id}`);

      const data = response.data.data || response.data;

      setCurrentSimulation(data);
      return data;
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Došlo je do greške prilikom učitavanja detalja simulacije.";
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
    fetchUserSimulations,
    fetchSimulationDetails,
    exportSimulationPdf,
    exportAiSimulationPdf,
    financedResult,
    selfFundingResult,
    simulations,
    pagination,
    currentSimulation,
    loading,
    isAiExporting,
    error,
  };
}
