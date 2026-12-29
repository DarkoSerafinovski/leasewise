import { formatMoney } from "@/lib/format";

/** Iznos bez decimala; znak evra ne prelazi u novi red. */
export const formatEuros = (value: number) =>
  formatMoney(Math.round(value)).replace(" ", "\u00a0");
