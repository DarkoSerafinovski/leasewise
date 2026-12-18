import React from "react";
import { AssetDetails } from "../../assets-catalog/types/assets";
import { useRouter } from "next/navigation";
import { CreditCard } from "lucide-react";

interface AssetHeaderProps {
  selectedAsset: AssetDetails;
  role: string | undefined;
}

export const AssetHeader: React.FC<AssetHeaderProps> = ({
  selectedAsset,
  role,
}) => {
  const router = useRouter();

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 lg:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-sm text-slate-900">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {selectedAsset.name}
        </h1>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
        <div className="bg-slate-50 border border-slate-200 px-5 py-3 rounded-xl flex flex-col justify-center">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Ukupna vrednost
          </span>
          <span className="text-2xl font-black text-cyan-700 tracking-tight mt-0.5">
            {Number(selectedAsset.total_price).toLocaleString()}{" "}
            <span className="text-sm font-semibold text-cyan-600">
              {selectedAsset.currency}
            </span>
          </span>
        </div>

        <div className="flex flex-col gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => router.push(`/assets/${selectedAsset.id}/financing`)}
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-semibold px-5 py-3 rounded-xl transition-colors border border-slate-300 text-center whitespace-nowrap cursor-pointer shadow-2xs text-xs w-full"
          >
            <CreditCard className="w-4 h-4 text-cyan-600 shrink-0" />
            <span>Načini finansiranja</span>
          </button>

          {role === "admin" && (
            <button
              type="button"
              onClick={() => router.push(`/assets/${selectedAsset.id}/edit`)}
              className="group inline-flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 active:scale-[0.98] text-white font-semibold px-5 py-3 rounded-xl transition-all shadow-xs text-center whitespace-nowrap cursor-pointer text-xs w-full"
            >
              <svg
                className="w-4 h-4 text-white transition-transform group-hover:rotate-12 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125"
                />
              </svg>
              <span>Izmeni asset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
