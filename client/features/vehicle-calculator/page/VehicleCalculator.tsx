"use client";

import { useState } from "react";
import { PublicShell } from "@/components/public/PublicShell";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatMoney, formatMonths } from "@/lib/format";
import { CalculatorInputs } from "../components/CalculatorInputs";
import { CostBreakdown } from "../components/CostBreakdown";
import { InvestQuestion } from "../components/InvestQuestion";
import { PaymentComparison } from "../components/PaymentComparison";
import { SimilarVehicles } from "../components/SimilarVehicles";
import { INITIAL_FORM, readForm } from "../fields";
import { formatEuros } from "../format";
import { useSimilarVehicles } from "../hooks/useSimilarVehicles";
import { useVehicleCost } from "../hooks/useVehicleCost";
import styles from "./calculator.module.css";

export default function VehicleCalculator() {
  const [form, setForm] = useState(INITIAL_FORM);
  const { errors, request } = readForm(form);
  const { data, error, isUpdating, settledRequest } = useVehicleCost(request);
  const { data: similarVehicles = [] } = useSimilarVehicles(settledRequest);
  const cash = data?.options.find(({ key }) => key === "cash");

  return (
    <PublicShell tone="paper">
      <main className={styles.page}>
        <div className={styles.layout}>
          <div className={styles.inputs}>
            <h1 className={styles.title}>Koliko vas auto stvarno košta?</h1>
            <CalculatorInputs
              form={form}
              errors={errors}
              assumptions={data?.assumptions}
              onChange={setForm}
            />
          </div>

          <div className={styles.results} aria-busy={isUpdating}>
            {error && (
              <p role="alert" className={styles.error}>
                {getApiErrorMessage(error, "Obračun trenutno nije dostupan.")}
              </p>
            )}
            {!request && (
              <p role="status" className={styles.error}>
                Ispravite označena polja da bismo osvežili rezultat.
              </p>
            )}

            {data && cash ? (
              <div
                className={isUpdating || !request ? styles.stale : undefined}
              >
                <section className={styles.answer} aria-live="polite">
                  <p className={styles.figure}>
                    {formatEuros(cash.costPerMonth)} <span>mesečno</span>
                  </p>
                  <p className={styles.answerText}>
                    To je {formatMoney(cash.costPerKm)} po kilometru, odnosno{" "}
                    {formatEuros(cash.totalCost)} za {formatMonths(form.months)}{" "}
                    ako platite keš. Na kraju vam ostaje auto vredan oko{" "}
                    {formatEuros(cash.residualValue)}.
                  </p>
                  <CostBreakdown
                    breakdown={data.monthlyBreakdown}
                    isElectric={form.fuelType === "electric"}
                  />
                </section>

                <section className={styles.compare}>
                  <h2>Kako da ga platite</h2>
                  <PaymentComparison result={data} />
                </section>

                <InvestQuestion
                  result={data}
                  hasSimilarVehicles={similarVehicles.length > 0}
                />

                {settledRequest && similarVehicles.length > 0 && (
                  <SimilarVehicles
                    vehicles={similarVehicles}
                    terms={{
                      downPaymentPct: Math.round(settledRequest.downPaymentPct),
                      tenureMonths: settledRequest.months,
                    }}
                  />
                )}

                <p className={styles.note}>
                  Procena služi za poređenje i nije ponuda ni finansijski savet.
                  Ukupan trošak je sve što platite, umanjeno za vrednost auta
                  koji vam ostaje.
                </p>
              </div>
            ) : (
              !error && <p role="status">Računamo...</p>
            )}
          </div>
        </div>
      </main>
    </PublicShell>
  );
}
