"use client";

import { Input } from "@/components/ui/Input";
import { CheckboxField } from "@/features/admin/components/admin-ui";
import { ResourceView } from "@/features/admin/components/ResourceView";
import {
  loadList,
  useAdminResource,
} from "@/features/admin/hooks/useAdminResource";
import type { MarketCategory } from "@/features/edit-asset/types/features";
import { formatPercent } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";

interface MarketCategoryDto {
  category_name: string;
  year_1_pct: number;
  annual_avg_pct: number;
  is_appreciation: boolean;
}

/** U bazi je udeo (0,15), a u formi i na ekranu procenat (15%). */
const toPercent = (share: string) => Number((Number(share) * 100).toFixed(2));
const toShare = (percent: FormDataEntryValue | null) =>
  Number((Number(percent) / 100).toFixed(4));

const SHOWN_YEARS = 5;

/** Koliko od cene ostaje po godinama, samo iz stopa kategorije. */
function ValueCurve({ category }: { category: MarketCategory }) {
  const sign = category.is_appreciation ? 1 : -1;
  const later = 1 + sign * Number(category.annual_avg_pct);
  const values = Array.from({ length: SHOWN_YEARS + 1 }, (_, year) =>
    year === 0
      ? 100
      : 100 *
        (1 + sign * Number(category.year_1_pct)) *
        Math.pow(later, year - 1),
  );
  const highest = Math.max(...values);
  return (
    <div className="flex w-full items-end gap-5 sm:w-72">
      <div aria-hidden="true" className="flex h-14 grow items-end gap-1">
        {values.map((value, year) => (
          <span
            key={year}
            className={`grow ${year === SHOWN_YEARS ? "bg-primary" : "bg-accent-strong"}`}
            style={{ height: `${(value / highest) * 100}%` }}
          />
        ))}
      </div>
      <p className="leading-tight">
        <strong className="block text-2xl tabular-nums">
          {Math.round(values[SHOWN_YEARS])}%
        </strong>
        <span className="text-sm text-subtle">cene posle 5 godina</span>
      </p>
    </div>
  );
}

export default function MarketDepreciationAdminView() {
  const resource = useAdminResource<MarketCategory, MarketCategoryDto>({
    name: "market-categories",
    load: loadList("/market/categories?category=vehicle"),
    createUrl: "/market/categories",
    alsoInvalidate: [queryKeys.assets.all],
  });

  return (
    <ResourceView
      title="Pad vrednosti"
      lead="Koliko vozila gube na vrednosti po kategorijama. Od ovoga zavise procena vrednosti i rata operativnog lizinga. Vozilo sa upisanim servisima ili osiguranjem gubi petinu manje od prikazanog."
      addLabel="Nova kategorija"
      editTitle="Izmena kategorije"
      emptyText="Još nema kategorija."
      resource={resource}
      getName={(item) => item.category_name}
      renderDetails={(item) => (
        <>
          {item.is_appreciation ? "Rast" : "Pad"}: prve godine{" "}
          <strong className="text-foreground">
            {formatPercent(toPercent(item.year_1_pct))}
          </strong>
          , zatim{" "}
          <strong className="text-foreground">
            {formatPercent(toPercent(item.annual_avg_pct))}
          </strong>{" "}
          godišnje
        </>
      )}
      renderAside={(item) => <ValueCurve category={item} />}
      renderFields={(item) => (
        <>
          <Input
            label="Naziv"
            name="category_name"
            defaultValue={item?.category_name}
            required
            placeholder="Gradski automobili"
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="Prva godina (%)"
              name="year_1_pct"
              type="number"
              step="0.01"
              min="0"
              max="100"
              defaultValue={item ? toPercent(item.year_1_pct) : ""}
              required
            />
            <Input
              label="Svaka sledeća godina (%)"
              name="annual_avg_pct"
              type="number"
              step="0.01"
              min="0"
              max="100"
              defaultValue={item ? toPercent(item.annual_avg_pct) : ""}
              required
            />
          </div>
          <CheckboxField
            name="is_appreciation"
            defaultChecked={item?.is_appreciation}
          >
            Vrednost raste umesto da pada
          </CheckboxField>
        </>
      )}
      toDto={(form) => ({
        category_name: String(form.get("category_name")).trim(),
        year_1_pct: toShare(form.get("year_1_pct")),
        annual_avg_pct: toShare(form.get("annual_avg_pct")),
        is_appreciation: form.has("is_appreciation"),
      })}
    />
  );
}
