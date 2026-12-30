import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Car } from "@/components/public/Car";
import { Panel } from "@/components/ui/Panel";
import {
  getBudget,
  SAFE_SHARE_PCT,
} from "@/features/dashboard/utils/dashboard-metrics";
import { AnimatedNumber } from "@/features/landing/components/AnimatedNumber";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { formatMoney, formatNumber, formatPercent } from "@/lib/format";
import type { UserProfileResponse } from "../types/profile";
import { BusinessForm } from "./BusinessForm";
import { IndividualForm } from "./IndividualForm";
import styles from "./budget-road.module.css";

function Figure({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div>
      <dt className="font-semibold text-subtle">{label}</dt>
      <dd>
        <span className="mt-1 block text-2xl leading-tight font-extrabold tracking-tight">
          {value}
        </span>
        {hint && <span className="mt-1 block text-subtle">{hint}</span>}
      </dd>
    </div>
  );
}

/** Potvrda važi samo za iznos koji je administrator video. */
function IncomeProof({ profile }: { profile: UserProfileResponse }) {
  const isBusiness = Boolean(profile.businessProfile);
  const income = Number(
    profile.individualProfile?.monthly_net_income ??
      profile.businessProfile?.ebitda ??
      0,
  );
  if (!(income > 0)) return null;
  if (profile.incomeVerified) {
    return (
      <p className="mt-6 flex items-center gap-2 text-lg font-semibold">
        <CheckCircle2
          className="h-6 w-6 shrink-0 text-band-mark"
          aria-hidden="true"
        />
        {isBusiness
          ? "Zarada potvrđena dokumentom"
          : "Prihod potvrđen dokumentom"}
      </p>
    );
  }
  return (
    <p className="mt-6 max-w-[60ch]">
      {isBusiness ? "Zarada nije potvrđena" : "Prihod nije potvrđen"}{" "}
      dokumentom.{" "}
      <Link
        href="/dashboard/documents"
        className="font-semibold underline underline-offset-4"
      >
        {isBusiness
          ? "Pošaljite bilans uspeha"
          : "Pošaljite potvrdu o prihodima"}
      </Link>
      . Nije obavezno i ne menja obračun.
    </p>
  );
}

/** Koliko mesečno ostaje posle postojećih obaveza, na traci celog prihoda. */
function MonthlyBudget({ profile }: { profile: UserProfileResponse }) {
  const isBusiness = Boolean(profile.businessProfile);
  const budget = getBudget(profile, undefined);
  if (!budget) {
    return (
      <p className="mt-6 max-w-[30ch] text-3xl leading-tight font-extrabold tracking-tight">
        Bez pozitivnog prihoda ne možemo da procenimo koju ratu možete da
        priuštite.
      </p>
    );
  }
  const { income, left, sharePct } = budget;
  return (
    <>
      <p className="mt-6">
        <span className="block text-[clamp(3.25rem,9vw,6rem)] leading-[0.9] font-extrabold tracking-[-0.05em] whitespace-nowrap">
          <AnimatedNumber value={Math.abs(left)} format={formatEuros} />
        </span>
        <span className="mt-3 block text-2xl leading-tight font-extrabold tracking-tight">
          {left >= 0
            ? "ostaje vam mesečno posle obaveza"
            : "mesečno vam nedostaje za obaveze"}
        </span>
      </p>
      <div
        className={styles.road}
        style={
          {
            "--spent": `${Math.min(sharePct, 100)}%`,
            "--limit": `${SAFE_SHARE_PCT}%`,
          } as CSSProperties
        }
      >
        <div className={styles.car} aria-hidden="true">
          <Car body="hatchback" viewBox="0 -60 1000 400" />
        </div>
        <div className={styles.track} aria-hidden="true">
          <div className={styles.spent} />
        </div>
        {!isBusiness && (
          <p className={styles.limit}>Savetujemo najviše {SAFE_SHARE_PCT}%</p>
        )}
      </div>
      <p className="mt-4 text-lg">
        <strong className="font-extrabold">
          {formatPercent(profile.debtRatioPct ?? sharePct)}
        </strong>{" "}
        {isBusiness ? "zarade" : "prihoda"} od {formatEuros(income)} već ide na
        obaveze
        {profile.dscr !== null &&
          `, pa ih zarada pokriva ${formatNumber(profile.dscr)} puta`}
        .
      </p>
    </>
  );
}

/** Prihodi i rate: podaci od kojih zavise ponude i procena simulacije. */
export function FinanceSection({ profile }: { profile: UserProfileResponse }) {
  const [isEditing, setIsEditing] = useState(false);
  const { individualProfile: individual, businessProfile: business } = profile;
  const savings = (individual ?? business)?.savings ?? null;
  const close = () => setIsEditing(false);

  if (isEditing) {
    return (
      <Panel title="Izmenite prihode i rate">
        <div className="mt-6">
          {individual && (
            <IndividualForm profile={individual} onClose={close} />
          )}
          {business && <BusinessForm profile={business} onClose={close} />}
        </div>
      </Panel>
    );
  }

  return (
    <section className="band overflow-hidden px-5 py-6 sm:px-9 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Prihodi i rate
        </h2>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="h-12 cursor-pointer bg-band-mark px-6 font-bold text-[#14161c] hover:bg-[#ffe06a]"
        >
          Izmenite podatke
        </button>
      </div>
      <MonthlyBudget profile={profile} />
      <dl className="mt-8 grid gap-x-8 gap-y-6 border-t-[6px] border-border pt-6 sm:grid-cols-2 xl:grid-cols-4">
        {individual && (
          <Figure
            label={
              individual.employment_status === "unemployed"
                ? "Mesečni prihodi"
                : "Mesečna neto plata"
            }
            value={formatMoney(individual.monthly_net_income)}
          />
        )}
        {business && (
          <Figure
            label="EBITDA godišnje"
            value={formatMoney(business.ebitda)}
            hint={
              business.net_profit === null
                ? "Unesite i neto dobit, da bismo oduzeli porez."
                : `Neto dobit je ${formatMoney(business.net_profit)}. Za rate računamo EBITDA bez poreza na dobit.`
            }
          />
        )}
        <Figure
          label="Rate koje već plaćate mesečno"
          value={formatMoney(
            (individual ?? business)?.external_monthly_debt ?? null,
          )}
        />
        <Figure
          label="Limit kartica i minusa"
          value={formatMoney((individual ?? business)?.credit_limits ?? null)}
          hint={
            profile.creditLimitsMonthly > 0
              ? `Računa se kao obaveza od ${formatMoney(profile.creditLimitsMonthly)} mesečno.`
              : undefined
          }
        />
        <Figure
          label={business ? "Novac na računima" : "Ušteđevina"}
          value={savings === null ? "Nije uneto" : formatMoney(Number(savings))}
          hint="Odavde kreće alat „Koji auto mogu“, a simulacija ovo poredi sa cenom vozila."
        />
      </dl>
      <IncomeProof profile={profile} />
    </section>
  );
}
