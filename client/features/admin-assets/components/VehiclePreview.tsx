import { VehicleScene } from "@/features/assets-catalog/components/VehicleScene";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { BODY_TYPE_LABELS } from "@/lib/format";
import type { AssetFormData } from "../types/asset.types";

/** Kartica iz kataloga, onakva kakvu će je kupac videti. */
export function VehiclePreview({ form }: { form: AssetFormData }) {
  const { vehicle, assetFeatures, base_price } = form;
  const extras = assetFeatures.reduce(
    (sum, { price_impact }) => sum + Number(price_impact),
    0,
  );
  const yearlyInsurance = form.insurances.reduce(
    (sum, { annual_premium }) => sum + Number(annual_premium),
    0,
  );
  const facts = [
    ["Osnovna cena", formatEuros(Number(base_price))],
    ["Oprema", formatEuros(extras)],
    ["Osiguranje godišnje", formatEuros(yearlyInsurance)],
  ];
  return (
    <aside className="bg-muted xl:sticky xl:top-6">
      <VehicleScene
        vehicle={{
          production_year: vehicle.production_year,
          fuel_type: vehicle.fuel_type || "petrol",
          body_type: vehicle.body_type || "sedan",
        }}
      />
      <div className="p-6">
        <p className="flex justify-between gap-4 text-subtle">
          <span>{vehicle.make || "Marka"}</span>
          <span>
            {vehicle.body_type
              ? BODY_TYPE_LABELS[vehicle.body_type]
              : "Karoserija"}
          </span>
        </p>
        <h2 className="text-2xl leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere]">
          {vehicle.model || "Model"}
        </h2>
        <p className="mt-4 text-4xl leading-none font-extrabold tracking-tight">
          {formatEuros(Number(base_price) + extras)}
        </p>
        <dl className="mt-5 border-t border-border pt-3">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3 py-1">
              <dt className="text-subtle">{label}</dt>
              <dd className="font-bold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </aside>
  );
}
