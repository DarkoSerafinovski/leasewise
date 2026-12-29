import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatMoney, formatNumber, formatPercent } from "@/lib/format";
import type { UserProfileResponse } from "../types/profile";
import { BusinessForm } from "./BusinessForm";
import { IndividualForm } from "./IndividualForm";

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
        <span className="mt-1 block text-4xl leading-tight font-extrabold tracking-tight">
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
      <p className="mt-6 flex items-center gap-2 text-lg font-semibold text-success">
        <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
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

function DebtRatio({
  ratio,
  dscr,
}: {
  ratio: number | null;
  /** Samo za firme sa postojećim obavezama. */
  dscr: number | null;
}) {
  if (ratio === null) {
    return (
      <p className="mt-8 max-w-[60ch] text-lg font-semibold">
        Bez pozitivnog prihoda ne možemo da procenimo koju ratu možete da
        priuštite.
      </p>
    );
  }
  return (
    <div className="mt-8">
      <p className="text-lg">
        <strong className="font-extrabold">{formatPercent(ratio)}</strong>{" "}
        {dscr === null
          ? "prihoda već ide na postojeće obaveze"
          : `zarade već ide na postojeće obaveze, pa ih pokriva ${formatNumber(dscr)} puta`}
      </p>
      <div aria-hidden="true" className="mt-2 h-4 bg-accent">
        <div
          className="h-full bg-primary"
          style={{ width: `${Math.min(ratio, 100)}%` }}
        />
      </div>
    </div>
  );
}

/** Prihodi i rate: podaci od kojih zavise ponude i procena simulacije. */
export function FinanceSection({ profile }: { profile: UserProfileResponse }) {
  const [isEditing, setIsEditing] = useState(false);
  const { individualProfile: individual, businessProfile: business } = profile;
  const savings = (individual ?? business)?.savings ?? null;
  const close = () => setIsEditing(false);

  return (
    <section className="border-2 border-foreground p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Prihodi i rate
        </h2>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>Izmenite podatke</Button>
        )}
      </div>

      {isEditing ? (
        <>
          {individual && (
            <IndividualForm profile={individual} onClose={close} />
          )}
          {business && <BusinessForm profile={business} onClose={close} />}
        </>
      ) : (
        <>
          <dl className="grid gap-6 sm:grid-cols-2">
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
              value={formatMoney(
                (individual ?? business)?.credit_limits ?? null,
              )}
              hint={
                profile.creditLimitsMonthly > 0
                  ? `Računa se kao obaveza od ${formatMoney(profile.creditLimitsMonthly)} mesečno.`
                  : undefined
              }
            />
            <Figure
              label={business ? "Novac na računima" : "Ušteđevina"}
              value={
                savings === null ? "Nije uneto" : formatMoney(Number(savings))
              }
              hint="Odavde kreće alat „Koji auto mogu“, a simulacija ovo poredi sa cenom vozila."
            />
          </dl>
          <IncomeProof profile={profile} />
          <DebtRatio ratio={profile.debtRatioPct} dscr={profile.dscr} />
        </>
      )}
    </section>
  );
}
