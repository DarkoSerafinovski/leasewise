"use client";

import { useState, type ReactNode } from "react";
import { Input } from "@/components/ui/Input";
import { Segmented } from "@/features/admin/components/admin-ui";
import { ResourceView } from "@/features/admin/components/ResourceView";
import { useAdminResource } from "@/features/admin/hooks/useAdminResource";
import type { InvestmentProfileOptions } from "@/features/investments-profile/types/investment-profile";
import { api } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { queryKeys } from "@/lib/query-keys";
import type { ExperienceLevel, RiskLevel } from "../types/levels";

const loadOptions = async () =>
  (await api.get<InvestmentProfileOptions>("/investment-profiles/options"))
    .data;

const TITLE = "Nivoi rizika i iskustva";
const LEAD =
  "Upitnik o riziku svrstava korisnika u jedan od ovih nivoa, a portfolio se poredi sa najvećim rizikom za taj nivo.";

function RiskLevels({ tabs }: { tabs: ReactNode }) {
  const resource = useAdminResource<RiskLevel, Omit<RiskLevel, "id">>({
    name: "risk-levels",
    load: async () => (await loadOptions()).risks ?? [],
    createUrl: "/investment-profiles/risks",
    itemUrl: "/investment-profiles/risk-levels",
    alsoInvalidate: [queryKeys.riskProfile],
  });

  return (
    <ResourceView
      title={TITLE}
      lead={LEAD}
      tabs={tabs}
      addLabel="Nov nivo rizika"
      editTitle="Izmena nivoa"
      emptyText="Još nema nivoa rizika."
      resource={resource}
      getName={(item) => item.name}
      renderDetails={(item) => (
        <>
          Rizik najviše{" "}
          <strong className="text-foreground">
            {formatNumber(item.max_risk_score)}
          </strong>
          {item.description && (
            <span className="block max-w-[70ch]">{item.description}</span>
          )}
        </>
      )}
      renderFields={(item) => (
        <>
          <Input
            label="Naziv"
            name="name"
            defaultValue={item?.name}
            required
            placeholder="Oprezan"
          />
          <Input
            label="Najveći rizik (od 0 do 1)"
            name="max_risk_score"
            type="number"
            step="0.01"
            min="0"
            max="1"
            defaultValue={item ? Number(item.max_risk_score) : ""}
            required
          />
          <Input
            label="Opis (nije obavezno)"
            name="description"
            defaultValue={item?.description ?? ""}
          />
        </>
      )}
      toDto={(form) => ({
        name: String(form.get("name")).trim(),
        max_risk_score: Number(form.get("max_risk_score")),
        description: String(form.get("description")).trim(),
      })}
    />
  );
}

function ExperienceLevels({ tabs }: { tabs: ReactNode }) {
  const resource = useAdminResource<
    ExperienceLevel,
    Omit<ExperienceLevel, "id">
  >({
    name: "experience-levels",
    load: async () => (await loadOptions()).experiences ?? [],
    createUrl: "/investment-profiles/experiences",
    itemUrl: "/investment-profiles/experience-levels",
    alsoInvalidate: [queryKeys.riskProfile],
  });

  return (
    <ResourceView
      title={TITLE}
      lead={LEAD}
      tabs={tabs}
      addLabel="Nov nivo iskustva"
      editTitle="Izmena nivoa"
      emptyText="Još nema nivoa iskustva."
      resource={resource}
      getName={(item) => item.name}
      renderDetails={(item) => `Stepen ${item.access_level} od 5`}
      renderFields={(item) => (
        <>
          <Input
            label="Naziv"
            name="name"
            defaultValue={item?.name}
            required
            placeholder="Početnik"
          />
          <Input
            label="Stepen (od 1 do 5)"
            name="access_level"
            type="number"
            min="1"
            max="5"
            defaultValue={item?.access_level ?? ""}
            required
          />
        </>
      )}
      toDto={(form) => ({
        name: String(form.get("name")).trim(),
        access_level: Number(form.get("access_level")),
      })}
    />
  );
}

export default function LevelsView() {
  const [kind, setKind] = useState<"risks" | "experiences">("risks");
  const tabs = (
    <Segmented
      legend="Prikaz"
      name="level-kind"
      options={{ risks: "Rizik", experiences: "Iskustvo" }}
      value={kind}
      onChange={setKind}
    />
  );
  return kind === "risks" ? (
    <RiskLevels tabs={tabs} />
  ) : (
    <ExperienceLevels tabs={tabs} />
  );
}
