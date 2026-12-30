"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { useUserSimulations } from "@/features/simulation-result/hooks/useSimulationQueries";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate, formatMonths } from "@/lib/format";
import { LaterSection } from "../components/LaterSection";
import { PlanSteps } from "../components/PlanSteps";
import { useDownloadPlan, useFinancialPlan } from "../hooks/useFinancialPlan";
import type { FinancialPlan } from "../types/financial-plan";

const PATH = "/dashboard/plan";
/** Najviše koliko server vraća odjednom. */
const MAX_SIMULATIONS = 50;
/** Izbor „bez vozila“ u adresi, jer se inače uzima poslednja simulacija. */
const NO_VEHICLE = "bez-vozila";

function TodayFacts({ today, isCompany }: FinancialPlan) {
  const facts = [
    [
      isCompany ? "Zarada firme mesečno" : "Prihod mesečno",
      today.monthlyIncome,
    ],
    ["Ostaje posle sadašnjih rata", today.freeMonthly],
    [isCompany ? "Raspoloživ novac" : "Ušteđevina", today.savings],
  ] as const;
  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-3xl font-extrabold tracking-tight">
          {isCompany ? "Gde je firma danas" : "Gde ste danas"}
        </h2>
        <Link
          href="/dashboard/profile"
          className="font-bold underline decoration-2 underline-offset-4 hover:decoration-4"
        >
          Izmenite na profilu
        </Link>
      </div>
      <dl className="mt-5 grid gap-5 md:grid-cols-3">
        {facts.map(([label, value]) => (
          <div key={label} className="border-t-2 border-foreground pt-3">
            <dt className="text-subtle">{label}</dt>
            <dd className="mt-1 text-3xl font-extrabold tracking-tight">
              {value === null ? "Nije uneto" : formatEuros(value)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function FinancialPlanView() {
  const router = useRouter();
  const chosen = useSearchParams().get("simulacija");
  const simulations = useUserSimulations(1, MAX_SIMULATIONS);
  const items = simulations.data?.data ?? [];
  const simulationId =
    chosen === NO_VEHICLE ? undefined : (chosen ?? items[0]?.id);
  // Bez izbora u adresi čeka se spisak, da se plan ne učitava dvaput.
  const isReady = chosen !== null || !simulations.isPending;
  const plan = useFinancialPlan(simulationId, { enabled: isReady });
  const download = useDownloadPlan();
  const error = plan.error ?? simulations.error;

  return (
    <div className="space-y-12">
      <header>
        <h1 className="text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
          {plan.data?.isCompany
            ? "Finansijski plan firme"
            : "Moj finansijski plan"}
        </h1>
        <p className="mt-3 max-w-prose text-lg text-subtle">
          Vaš profil, izabrano vozilo i rate koje već plaćate, složeni u korake
          sa datumima. U PDF-u su i svi iznosi.
        </p>
        <div className="mt-6 flex flex-wrap items-end gap-4">
          {items.length > 0 && (
            <div className="w-full sm:w-96">
              <Select
                label="Vozilo koje planirate"
                value={simulationId ?? NO_VEHICLE}
                onChange={(event) =>
                  router.replace(`${PATH}?simulacija=${event.target.value}`, {
                    scroll: false,
                  })
                }
                options={[
                  ...items.map((item) => ({
                    value: item.id,
                    label: `${item.asset.name}, ${formatMonths(item.loanTermMonths)}, ${formatDate(item.createdAt)}${item.simulationType === "self_funding" ? ", self-funding" : ""}`,
                  })),
                  { value: NO_VEHICLE, label: "Bez novog vozila" },
                ]}
              />
            </div>
          )}
          <Button
            onClick={() => download.mutate(simulationId)}
            isLoading={download.isPending}
            disabled={!plan.data}
          >
            Preuzmite PDF
          </Button>
        </div>
        {download.error && (
          <p role="alert" className="mt-3 font-semibold text-danger">
            PDF nije napravljen. Pokušajte ponovo.
          </p>
        )}
      </header>

      {error && (
        <p role="alert" className="font-semibold text-danger">
          {getApiErrorMessage(error, "Plan nije moguće učitati.")}
        </p>
      )}
      {!plan.data && !error && (
        <div
          className="min-h-72 animate-pulse bg-muted motion-reduce:animate-none"
          role="status"
          aria-label="Učitavanje plana"
        />
      )}
      {plan.data && (
        <>
          <TodayFacts {...plan.data} />
          {simulations.data && items.length === 0 && (
            <p className="border-2 border-border p-6 text-lg">
              Plan je potpuniji uz vozilo.{" "}
              <Link
                href="/assets"
                className="font-bold underline decoration-2 underline-offset-4"
              >
                Izaberite ga i sačuvajte simulaciju
              </Link>
              , pa će se pojaviti ovde.
            </p>
          )}
          <PlanSteps steps={plan.data.steps} />
          {plan.data.later && <LaterSection later={plan.data.later} />}
          <p className="max-w-prose text-sm text-muted-foreground">
            Informativan obračun, a ne investicioni, poreski ni pravni savet.
          </p>
        </>
      )}
    </div>
  );
}
