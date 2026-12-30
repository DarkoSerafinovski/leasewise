"use client";

import { useState } from "react";
import Link from "next/link";
import { Car } from "@/components/public/Car";
import { PublicShell } from "@/components/public/PublicShell";
import { formatEuros } from "@/features/vehicle-calculator/format";
import { useAuth } from "@/context/AuthContext";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { isClientRole } from "@/lib/roles";
import { getApiErrorMessage } from "@/lib/api-error";
import { BudgetForm, SAVINGS_LIMITS } from "../components/BudgetForm";
import { MonthlyCost } from "../components/MonthlyCost";
import { OutOfReach } from "../components/OutOfReach";
import { getVehicleHref, VehicleGroup } from "../components/VehicleGroup";
import { useAffordableVehicles } from "../hooks/useAffordableVehicles";
import type {
  AffordabilityStatus,
  AffordableVehicle,
  Budget,
} from "../types/affordable-vehicle";
import styles from "./affordable.module.css";

const INITIAL_BUDGET: Budget = {
  savings: 10_000,
  monthlyBudget: 250,
  months: 60,
  annualReturnPct: 4,
  includeRental: false,
  monthlyIncome: 0,
  monthlyDebt: 0,
  isBusiness: false,
};

/** Ušteđevina sa profila na koraku i u granicama klizača. */
const toSavings = (value: number | null | undefined) =>
  value == null
    ? null
    : Math.min(
        Math.floor(Number(value) / SAVINGS_LIMITS.step) * SAVINGS_LIMITS.step,
        SAVINGS_LIMITS.max,
      );

const GROUPS: Array<{
  status: AffordabilityStatus;
  title: string;
  description: string;
}> = [
  {
    status: "self_funded",
    title: "Rate plaća vaš uloženi novac",
    description:
      "Posle učešća vam ostaje dovoljno da uloženi novac plaća celu ratu. Vi dajete samo za servise i osiguranje.",
  },
  {
    status: "with_contribution",
    title: "Deo rate plaćate vi",
    description:
      "Ostatak ušteđevine posle učešća je uložen i plaća deo rate, a razliku dajete svakog meseca. Učešće smo izabrali tako da ona bude najmanja.",
  },
  {
    status: "cash_only",
    title: "Možete samo za keš",
    description:
      "Ušteđevina pokriva cenu, ali nema ponude čija rata staje u vaš mesečni iznos i primanja.",
  },
];

/** Dva koraka pre mesečnog iznosa: šta se plaća odmah i šta radi ostatak. */
function describeSavings({ plan, total_price }: AffordableVehicle): string {
  if (!plan) {
    return `Ušteđevinom ga plaćate odmah, ceo iznos od ${formatEuros(total_price)}.`;
  }
  const { upfront, invested, monthlyPayment, contribution } = plan;
  const start = `Od ušteđevine odmah dajete ${formatEuros(upfront)}`;
  if (invested < 1) return `${start}, pa ratu plaćate sami.`;
  return `${start}, a ${formatEuros(invested)} ulažete. Taj novac svakog meseca plaća ${
    contribution === 0
      ? `celu ratu od ${formatEuros(monthlyPayment)}`
      : "deo rate"
  }.`;
}

/** Najskuplje vozilo koje može; auto se menja dok korisnik pomera klizače. */
function BestVehicle({
  vehicles,
  months,
}: {
  vehicles: AffordableVehicle[];
  months: number;
}) {
  const possible = vehicles.filter(({ status }) => status !== "out_of_reach");
  const best = possible.reduce<AffordableVehicle | null>(
    (top, item) => (top && top.total_price >= item.total_price ? top : item),
    null,
  );

  return (
    <div className={styles.best}>
      <div aria-live="polite">
        <p className={styles.count}>
          {possible.length} <span>od {vehicles.length} vozila</span>
        </p>
        {best ? (
          <p className={styles.bestText}>
            Najviše što možete je{" "}
            <Link href={getVehicleHref(best, months)} prefetch={false}>
              {best.vehicle.make} {best.vehicle.model}
            </Link>{" "}
            od {formatEuros(best.total_price)}. {describeSavings(best)}
          </p>
        ) : (
          <p className={styles.bestText}>
            Sa ovim iznosima još nijedno. Ispod piše koliko vam nedostaje.
          </p>
        )}
      </div>
      <div className={styles.bestScene}>
        {best && <MonthlyCost item={best} />}
        <div key={best?.id} className={styles.bestCar}>
          <Car body={best?.vehicle.body_type} viewBox="0 -60 1000 400" />
        </div>
      </div>
    </div>
  );
}

export default function AffordableVehicles() {
  const { user } = useAuth();
  const { data: profile } = useProfile({
    enabled: isClientRole(user?.role),
  });
  // Dok korisnik ništa ne promeni, polazi se od ušteđevine sa profila.
  const [changedBudget, setBudget] = useState<Budget | null>(null);
  const profileSavings = toSavings(
    (profile?.individualProfile ?? profile?.businessProfile)?.savings,
  );
  const hasProfileIncome = (profile?.monthlyIncome ?? 0) > 0;
  const budget: Budget = {
    ...INITIAL_BUDGET,
    ...(profileSavings !== null && { savings: profileSavings }),
    ...changedBudget,
    // Primanja sa profila važe i kada korisnik pomeri klizače.
    ...(profile &&
      hasProfileIncome && {
        monthlyIncome: profile.monthlyIncome ?? 0,
        monthlyDebt: profile.monthlyObligations,
        isBusiness: !!profile.businessProfile,
      }),
  };
  const { data: vehicles, error, isUpdating } = useAffordableVehicles(budget);
  const outOfReach =
    vehicles?.filter(({ status }) => status === "out_of_reach") ?? [];

  return (
    <PublicShell>
      <main className={styles.page}>
        <section className={styles.hero}>
          <div>
            <h1>Koji auto mogu?</h1>
            <BudgetForm
              budget={budget}
              hasProfileIncome={hasProfileIncome}
              onChange={setBudget}
            />
            {!changedBudget && profileSavings !== null && (
              <p className={styles.hint}>Ušteđevina je sa vašeg profila.</p>
            )}
          </div>
          {vehicles ? (
            <BestVehicle vehicles={vehicles} months={budget.months} />
          ) : (
            !error && <p role="status">Računamo...</p>
          )}
        </section>

        <div className={styles.results} aria-busy={isUpdating}>
          <div className={styles.inner} data-updating={isUpdating}>
            {error && (
              <p role="alert" className={styles.error}>
                {getApiErrorMessage(error, "Obračun trenutno nije dostupan.")}
              </p>
            )}
            {GROUPS.map(({ status, ...group }) => {
              const items = vehicles?.filter((item) => item.status === status);
              return items?.length ? (
                <VehicleGroup
                  key={status}
                  {...group}
                  vehicles={items}
                  months={budget.months}
                />
              ) : null;
            })}
            {outOfReach.length > 0 && <OutOfReach vehicles={outOfReach} />}
            <ul className={styles.notes}>
              <li>
                Računamo sa celom ušteđevinom. Novac za hitne slučajeve ostavite
                sa strane i nemojte ga unositi.
              </li>
              <li>
                Prinos je isti svakog meseca, a uračunati su porez i provizija
                na ulaganja. Stvarni prinos se menja, pa doplata može biti i
                veća.
              </li>
              <li>
                Kada je kamata viša od prinosa, plaćanje u kešu je povoljnije
                ako imate ceo iznos.
              </li>
              <li>
                Uz kredit i lizing se često traži kasko, pa kod vozila označenih
                „bez kaska“ računajte na veći mesečni iznos.
              </li>
              <li>
                {budget.monthlyIncome > 0
                  ? "U granicu zaduženosti ulazi cela rata, i kada je plaća uloženi novac. Konačnu odluku donosi banka ili lizing kuća."
                  : "Primanja niste uneli, pa ne proveravamo da li bi vam banka ili lizing kuća odobrile ratu."}
              </li>
            </ul>
          </div>
        </div>
      </main>
    </PublicShell>
  );
}
