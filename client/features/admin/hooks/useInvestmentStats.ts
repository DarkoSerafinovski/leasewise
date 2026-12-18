import { useState } from "react";
import { AxiosError } from "axios";
import { api } from "@/lib/api";

export function useInvestmentStats() {
  const [investmentCount, setInvestmentCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInvestmentStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<{ count: number }>(
        `/investment-profiles/count`,
      );

      setInvestmentCount(response.data.count);
      return response.data.count;
    } catch (err: unknown) {
      if (err instanceof AxiosError) {
        setError(
          err.response?.data?.message ||
            "Greška prilikom učitavanja statistike.",
        );
      } else {
        setError("Došlo je do neočekivane greške.");
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getPercentage = (totalUsers: number) => {
    if (!totalUsers || totalUsers === 0) return 0;
    return Math.round((investmentCount / totalUsers) * 100);
  };

  return {
    investmentCount,
    loading,
    error,
    fetchInvestmentStats,
    getPercentage,
  };
}
