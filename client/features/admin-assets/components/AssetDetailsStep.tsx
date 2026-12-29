import React, { useEffect } from "react";
import { Building2, Euro } from "lucide-react";
import { useMarketDepreciation } from "../../market-depreciation/hooks/useMarket";
import { AssetDetailsStepProps } from "../types/asset.types";
import { Input } from "@/components/ui/Input"; // Prilagodi putanju do tvoje Input komponente
import { Select } from "@/components/ui/Select"; // Prilagodi putanju do tvoje Select komponente

export const AssetDetailsStep: React.FC<AssetDetailsStepProps> = ({
  name,
  asset_type,
  base_price,
  currency,
  market_category_id,
  onChange,
}) => {
  const {
    categories,
    fetchCategories,
    loading: loadingCategories,
  } = useMarketDepreciation();

  useEffect(() => {
    if (asset_type) {
      fetchCategories(asset_type);
      onChange("market_category_id", "");
    }
  }, [asset_type]);

  // Obračuni ne preračunavaju valute, pa su svi iznosi u evrima.
  const currencyOptions = [{ value: "EUR", label: "EUR (€)" }];

  const categoryOptions = [
    {
      value: "",
      label: loadingCategories
        ? "Učitavanje kategorija..."
        : "Izaberi kategoriju...",
      disabled: true,
    },
    ...categories.map((cat) => ({
      value: String(cat.id),
      label: cat.category_name,
    })),
  ];

  return (
    <div className="space-y-6 text-foreground">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight">
          Osnovne informacije
        </h2>
        <p className="mt-1 text-subtle">
          Unesite osnovne podatke o vozilu i izaberite odgovarajuću kategoriju.
        </p>
      </div>

      {asset_type === "property" && (
        <Input
          label="Naziv nekretnine *"
          placeholder="Unesi naziv nekretnine"
          value={name}
          onChange={(e) => onChange("name", e.target.value)}
          icon={Building2}
        />
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2">
          <Input
            label="Osnovna cena *"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={base_price}
            onChange={(e) =>
              onChange(
                "base_price",
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
            icon={Euro}
          />
        </div>

        <div>
          <Select
            label="Valuta *"
            options={currencyOptions}
            value={currency}
            onChange={(e) => onChange("currency", e.target.value)}
          />
        </div>
      </div>

      <Select
        label="Tržišna kategorija"
        options={categoryOptions}
        value={market_category_id === "" ? "" : String(market_category_id)}
        onChange={(e) =>
          onChange(
            "market_category_id",
            e.target.value === "" ? "" : Number(e.target.value),
          )
        }
        disabled={!asset_type || loadingCategories}
      />
    </div>
  );
};
