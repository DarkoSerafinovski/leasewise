import {
  queryOptions,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  CreateInvestmentPortfolioDto,
  InvestmentPortfolioResponse,
  PortfolioCompositionDto,
} from "../types/Portfolios";
import { api } from "@/lib/api";
import { getApiErrorMessage } from "@/lib/api-error";
import { queryKeys } from "@/lib/query-keys";

interface PortfolioPreview {
  expectedAnnualReturnPct: number;
  annualVolatilityPct: number;
  /** Rizik na skali 0-1, uporediv sa nivoom rizika korisnika. */
  riskScore: number | null;
}

/** Portfoliji ulogovanog korisnika (`GET /portfolios/my`). */
export function useMyPortfolios() {
  return useQuery({
    queryKey: queryKeys.portfolios.my,
    queryFn: async () => {
      const { data } =
        await api.get<InvestmentPortfolioResponse[]>("/portfolios/my");
      return data;
    },
  });
}

/**
 * Očekivani prinos i rizik (volatilnost sa korelacijama) za dati sastav.
 * Računa se tek kada su svi instrumenti izabrani i zbir udela je 100%.
 */
function portfolioPreviewOptions(compositions: PortfolioCompositionDto[]) {
  const items = compositions.map((c) => ({
    instrument_id: c.instrument_id,
    allocation_pct: Number(c.allocation_pct),
  }));
  const total = items.reduce((sum, c) => sum + c.allocation_pct, 0);
  const isComplete =
    items.length > 0 &&
    items.every((c) => c.instrument_id && c.allocation_pct > 0) &&
    Math.abs(total - 100) < 0.01;

  return queryOptions({
    queryKey: queryKeys.portfolios.preview(JSON.stringify(items)),
    enabled: isComplete,
    queryFn: async () =>
      (
        await api.post<PortfolioPreview>("/investments/portfolio-preview", {
          compositions: items,
        })
      ).data,
  });
}

export function usePortfolioPreview(compositions: PortfolioCompositionDto[]) {
  return useQuery(portfolioPreviewOptions(compositions));
}

/** Isti obračun za više sastava odjednom, npr. za gotove predloge. */
export function usePortfolioPreviews(
  compositions: PortfolioCompositionDto[][],
) {
  return useQueries({ queries: compositions.map(portfolioPreviewOptions) });
}

/**
 * Lista portfolija + mutacije. Posle svake izmene lista se
 * osvežava sa servera, pa i aktivacija jednog portfolija ispravno
 * prikazuje deaktivaciju ostalih.
 */
export function usePortfolios() {
  const queryClient = useQueryClient();
  const portfoliosQuery = useMyPortfolios();

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.portfolios.my });

  const create = useMutation({
    mutationFn: async (dto: CreateInvestmentPortfolioDto) =>
      (await api.post<InvestmentPortfolioResponse>("/portfolios", dto)).data,
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: async ({
      id,
      dto,
    }: {
      id: string;
      dto: Partial<CreateInvestmentPortfolioDto>;
    }) =>
      (await api.patch<InvestmentPortfolioResponse>(`/portfolios/${id}`, dto))
        .data,
    onSuccess: invalidate,
  });

  const activate = useMutation({
    mutationFn: async (id: string) =>
      (
        await api.patch<InvestmentPortfolioResponse>(
          `/portfolios/${id}/activate`,
        )
      ).data,
    onSuccess: invalidate,
  });

  return {
    portfolios: portfoliosQuery.data ?? [],
    loading: portfoliosQuery.isPending,
    error: portfoliosQuery.error
      ? getApiErrorMessage(
          portfoliosQuery.error,
          "Greška pri učitavanju portfolija.",
        )
      : null,
    createPortfolio: (dto: CreateInvestmentPortfolioDto) =>
      create.mutateAsync(dto),
    updatePortfolio: (id: string, dto: Partial<CreateInvestmentPortfolioDto>) =>
      update.mutateAsync({ id, dto }),
    activatePortfolio: (id: string) => activate.mutateAsync(id),
  };
}
