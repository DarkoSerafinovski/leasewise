import { Button } from "@/components/ui/Button";
import { MarketCorrelationResponse } from "../types/Correlations";
import { MarketInstrumentResponse } from "@/features/market-instruments/types/Investments";

interface MarketCorrelationRowProps {
  item: MarketCorrelationResponse;
  instruments: MarketInstrumentResponse[];
  onEdit: (item: MarketCorrelationResponse) => void;
  onDelete: (id: string) => void;
  isAdmin: boolean;
}

const getCorrelationBadgeColor = (val: number) => {
  if (val > 0.5)
    return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400";
  if (val < -0.5)
    return "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400";
  return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
};

const getDetailedCorrelationExplanation = (val: number) => {
  if (val > 0.8)
    return "Izrazito jaka pozitivna (+0.8 do +1.0): Kada Instrument A krene na gore, Instrument B ga skoro uvek verno prati i raste sa njim (i obrnuto pri padu). Nema zaštite od rizika ako držiš oba.";
  if (val > 0.4)
    return "Umerena pozitivna (+0.4 do +0.8): Instrumenti se najčešće kreću u istom smeru, mada povremeno umeju da se raziđu.";
  if (val >= -0.4 && val <= 0.4)
    return "Neutralna / Nema korelacije (-0.4 do +0.4): Kretanje Instrumenta A uopšte ne utiče na Instrument B. Kreću se potpuno nezavisno jedno od drugog (odlično za smanjenje rizika).";
  if (val >= -0.8)
    return "Umerena negativna (-0.8 do -0.4): Kada Instrument A krene na gore, Instrument B ima tendenciju da ide na dole (suprotno kretanje).";
  return "Izrazito jaka negativna (-1.0 do -0.8): Savršena opozicija! Kada Instrument A raste, Instrument B pada, i obrnuto. Idealno za balansiranje i zaštitu portfolija.";
};

export function MarketCorrelationRow({
  item,
  instruments,
  onEdit,
  onDelete,
  isAdmin,
}: MarketCorrelationRowProps) {
  const instA = instruments.find((i) => i.id === item.instrument_a.id);
  const instB = instruments.find((i) => i.id === item.instrument_b.id);

  return (
    <tr className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
      <td className="py-4 px-6 font-medium text-gray-900 dark:text-white">
        {instA ? `${instA.ticker} ` : item.instrument_a.id}
      </td>
      <td className="py-4 px-6 font-medium text-gray-900 dark:text-white">
        {instB ? `${instB.ticker} ` : item.instrument_b.id}
      </td>
      <td className="py-4 px-6">
        <div className="relative inline-block group cursor-help">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCorrelationBadgeColor(
              item.correlation_coefficient,
            )}`}
          >
            {item.correlation_coefficient}
          </span>

          <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-50 w-72 p-3 text-xs bg-gray-900 text-white rounded-lg shadow-xl dark:bg-gray-700 dark:text-gray-100 pointer-events-none">
            <p className="font-semibold mb-1 border-b border-gray-700 pb-1">
              Koeficijent korelacije: {item.correlation_coefficient}
            </p>
            <p className="leading-relaxed">
              {getDetailedCorrelationExplanation(item.correlation_coefficient)}
            </p>
            <div className="absolute left-4 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-gray-900 dark:border-t-gray-700"></div>
          </div>
        </div>
      </td>
      <td className="py-4 px-6 text-gray-500 dark:text-gray-400 text-xs">
        {new Date(item.last_calculated).toLocaleDateString()}
      </td>
      {isAdmin && (
        <td className="py-4 px-6 text-right">
          <div className="inline-flex flex-col gap-1.5 w-24">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-center"
              onClick={() => onEdit(item)}
            >
              Izmeni
            </Button>
            <Button
              variant="danger"
              size="sm"
              className="w-full justify-center"
              onClick={() => onDelete(item.id)}
            >
              Obriši
            </Button>
          </div>
        </td>
      )}
    </tr>
  );
}
