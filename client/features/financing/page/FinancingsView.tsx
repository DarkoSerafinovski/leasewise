"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Modal } from "@/components/ui/Modal";
import { getApiErrorMessage } from "@/lib/api-error";
import { FinancingCard } from "../components/FinancingCard";
import { FinancingForm } from "../components/FinancingForm";
import { NotificationsSection } from "../components/NotificationsSection";
import { useDeleteFinancing, useFinancings } from "../hooks/useFinancings";
import { useSimulationDraft } from "../hooks/useSimulationDraft";
import type { Financing, FinancingDraft } from "../types/financing";

const PATH = "/dashboard/finansiranje";

/** Izmena kreće od današnjeg stanja, a ne od onoga na dan unosa. */
const toDraft = (financing: Financing): FinancingDraft => ({
  name: financing.name,
  productType: financing.productType,
  remainingDebt: financing.current?.remainingDebt,
  monthsLeft: financing.current?.monthsLeft,
  annualRatePct: financing.annualRatePct,
  indexRateId: financing.index?.id ?? null,
  emailAlerts: financing.emailAlerts,
});

export default function FinancingsView() {
  const router = useRouter();
  const simulationId = useSearchParams().get("simulacija") ?? undefined;
  const { data: financings, isPending, error } = useFinancings();
  const { draft, isPending: isDraftPending } = useSimulationDraft(simulationId);
  const remove = useDeleteFinancing();
  /** `new` je prazna forma. */
  const [edited, setEdited] = useState<Financing | "new" | null>(null);
  const [deleted, setDeleted] = useState<Financing | null>(null);

  const closeForm = () => {
    setEdited(null);
    // Osvežavanje strane ne sme ponovo da otvori formu iz simulacije.
    if (simulationId) router.replace(PATH);
  };
  const isFormOpen = edited !== null || !!simulationId;
  const formDraft =
    edited === null ? (draft ?? {}) : edited === "new" ? {} : toDraft(edited);

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
            Moje finansiranje
          </h1>
          <p className="mt-3 max-w-prose text-lg text-subtle">
            Unesite kredit ili lizing koji već otplaćujete. Poredimo ga sa našim
            ponudama i pratimo EURIBOR, pa vam javimo kada se isplati da ga
            zamenite jeftinijim.
          </p>
        </div>
        <Button onClick={() => setEdited("new")}>Dodajte finansiranje</Button>
      </header>

      <NotificationsSection scope="financing" />

      {error && (
        <p role="alert" className="font-semibold text-danger">
          {getApiErrorMessage(error, "Finansiranja nije moguće učitati.")}
        </p>
      )}
      {isPending && (
        <div
          className="min-h-64 animate-pulse bg-muted motion-reduce:animate-none"
          role="status"
          aria-label="Učitavanje finansiranja"
        />
      )}
      {financings?.length === 0 && (
        <p className="border-2 border-border p-6 text-lg">
          Još ne pratite nijedno finansiranje. Trebaju vam samo tri podatka:
          preostali dug, broj rata i kamata.
        </p>
      )}
      {financings && financings.length > 0 && (
        <ul className="space-y-12">
          {financings.map((financing) => (
            <FinancingCard
              key={financing.id}
              financing={financing}
              onEdit={() => setEdited(financing)}
              onDelete={() => {
                remove.reset();
                setDeleted(financing);
              }}
            />
          ))}
        </ul>
      )}

      {isFormOpen && (
        <Modal
          title={
            edited && edited !== "new"
              ? "Današnje stanje"
              : "Finansiranje koje pratite"
          }
          onClose={closeForm}
        >
          {isDraftPending && edited === null ? (
            <p role="status">Učitavanje simulacije...</p>
          ) : (
            <FinancingForm
              id={edited && edited !== "new" ? edited.id : undefined}
              draft={formDraft}
              onClose={closeForm}
            />
          )}
        </Modal>
      )}
      <ConfirmModal
        isOpen={deleted !== null}
        title="Prestanak praćenja"
        message={`${deleted?.name ?? ""}: brišu se i podaci i obaveštenja o njemu.`}
        error={
          remove.error &&
          getApiErrorMessage(remove.error, "Brisanje nije uspelo.")
        }
        isLoading={remove.isPending}
        onConfirm={() =>
          deleted &&
          remove.mutate(deleted.id, { onSuccess: () => setDeleted(null) })
        }
        onClose={() => setDeleted(null)}
      />
    </div>
  );
}
