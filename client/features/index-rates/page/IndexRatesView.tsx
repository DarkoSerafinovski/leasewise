"use client";

import { Input } from "@/components/ui/Input";
import { ResourceView } from "@/features/admin/components/ResourceView";
import {
  loadList,
  useAdminResource,
} from "@/features/admin/hooks/useAdminResource";
import { formatDate } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { IndexRate, IndexRatePayload } from "../hooks/useIndexRates";

/** Stopa se unosi na tri decimale, pa se tako i prikazuje. */
const formatRate = (value: string | number) =>
  `${Number(value).toLocaleString("sr-RS", { maximumFractionDigits: 3 })}%`;

export default function IndexRatesView() {
  const resource = useAdminResource<IndexRate, IndexRatePayload>({
    name: "index-rates",
    load: loadList("/index-rates"),
    createUrl: "/index-rates",
    alsoInvalidate: [queryKeys.financialProducts.all],
  });

  return (
    <ResourceView
      title="Referentne stope"
      lead="Dodaju se na nominalnu kamatu kod proizvoda sa promenljivom stopom, pa izmena odmah menja rate. EURIBOR se sam osvežava kada ECB objavi prosek za prošli mesec."
      addLabel="Nova stopa"
      editTitle="Izmena stope"
      emptyText="Još nema referentnih stopa."
      resource={resource}
      getName={(item) => item.name}
      renderDetails={(item) => (
        <>
          Izmenjeno {formatDate(item.last_updated)}
          {item.source_period &&
            `, prosek ECB-a za ${item.source_period.split("-").reverse().join("/")}`}
        </>
      )}
      renderAside={(item) => (
        <strong className="text-3xl leading-none font-extrabold tracking-tight tabular-nums">
          {formatRate(item.current_value)}
        </strong>
      )}
      renderFields={(item) => (
        <>
          <Input
            label="Naziv"
            name="name"
            defaultValue={item?.name}
            required
            placeholder="3M EURIBOR"
          />
          <Input
            label="Trenutna vrednost (%)"
            name="current_value"
            type="number"
            step="0.001"
            min="-10"
            max="50"
            defaultValue={item ? Number(item.current_value) : ""}
            required
          />
        </>
      )}
      toDto={(form) => ({
        name: String(form.get("name")).trim(),
        current_value: Number(form.get("current_value")),
      })}
    />
  );
}
