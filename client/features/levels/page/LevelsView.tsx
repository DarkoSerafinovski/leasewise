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

const MAX_ACCESS_LEVEL = 5;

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
      renderDetails={(item) => item.description}
      renderAside={(item) => (
        <div className="w-full sm:w-56">
          <p className="flex items-baseline justify-between gap-4">
            <span className="text-subtle">Rizik najviše</span>
            <strong className="text-xl tabular-nums">
              {formatNumber(item.max_risk_score)}
            </strong>
          </p>
          <div aria-hidden="true" className="mt-1.5 h-3 bg-accent-strong">
            <div
              className="h-full bg-primary"
              style={{ width: `${Number(item.max_risk_score) * 100}%` }}
            />
          </div>
        </div>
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
      renderAside={(item) => (
        <div className="w-full sm:w-56">
          <p className="text-subtle">
            Stepen{" "}
            <strong className="text-foreground">{item.access_level}</strong> od{" "}
            {MAX_ACCESS_LEVEL}
          </p>
          <div aria-hidden="true" className="mt-1.5 flex gap-1">
            {Array.from({ length: MAX_ACCESS_LEVEL }, (_, index) => (
              <span
                key={index}
                className={`h-3 grow ${index < item.access_level ? "bg-primary" : "bg-accent-strong"}`}
              />
            ))}
          </div>
        </div>
      )}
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
