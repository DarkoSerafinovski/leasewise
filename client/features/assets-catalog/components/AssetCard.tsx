import Link from "next/link";
import { BODY_TYPE_LABELS, formatMoney } from "@/lib/format";
import { Asset } from "../types/assets";
import { VehicleScene } from "./VehicleScene";

export function AssetCard({ asset }: { asset: Asset }) {
  const { vehicle } = asset;
  const hasExtras = (asset.assetFeatures?.length ?? 0) > 0;

  return (
    <Link
      href={`/assets/${asset.id}`}
      className="group flex flex-col border-2 border-foreground bg-card transition-colors hover:border-primary"
    >
      <VehicleScene vehicle={vehicle} />
      <div className="flex flex-1 flex-col p-5">
        <h2 className="leading-tight text-balance">
          {vehicle ? (
            <>
              <span className="flex justify-between gap-4 font-semibold text-subtle">
                <span>{vehicle.make}</span>{" "}
                <span>{BODY_TYPE_LABELS[vehicle.body_type]}</span>
              </span>{" "}
              <span className="block text-2xl font-extrabold">
                {vehicle.model}
              </span>
            </>
          ) : (
            <span className="text-2xl font-extrabold">{asset.name}</span>
          )}
        </h2>
        <p className="mt-auto pt-5 text-4xl leading-none font-extrabold tracking-tighter whitespace-nowrap text-brand">
          {formatMoney(asset.base_price, asset.currency)}
        </p>
        <p className="mt-2 text-sm text-subtle">
          {hasExtras ? "Osnovna cena, bez dodatne opreme" : "Osnovna cena"}
        </p>
      </div>
    </Link>
  );
}
