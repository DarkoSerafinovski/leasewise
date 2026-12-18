"use client";

import { Asset } from "@/features/simulation-result/types/Simulation";
import Link from "next/link";
import React from "react";

interface AssetDetailsCardProps {
  asset: Asset;
  totalPrice: string;
}

export const AssetDetailsCard: React.FC<AssetDetailsCardProps> = ({
  asset,
  totalPrice,
}) => {
  const basePriceFormatted = Number(totalPrice).toLocaleString("sr-RS");

  return (
    <Link
      href={`/assets/${asset.id}`}
      className="block rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm transition-all duration-200 hover:border-cyan-600/50 hover:shadow-md group text-slate-900"
    >
      <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 group-hover:text-cyan-800 transition-colors">
        Imovina
      </span>
      <h3 className="text-lg font-bold text-slate-900 group-hover:text-cyan-700 transition-colors">
        {asset.name}
      </h3>
      <div className="text-sm text-slate-600 space-y-1.5 pt-1">
        <p>
          Ukupna cena:{" "}
          <span className="font-semibold text-slate-900">
            {basePriceFormatted} {asset.currency}
          </span>
        </p>
        <p>
          Tip imovine:{" "}
          <span className="capitalize font-semibold text-slate-800">
            {asset.asset_type === "vehicle" ? "Vozilo" : "Nekretnina"}
          </span>
        </p>
      </div>
    </Link>
  );
};
