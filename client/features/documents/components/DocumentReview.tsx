"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatMoney } from "@/lib/format";
import { useVerifyDocument } from "../hooks/useDocuments";

interface DocumentReviewProps {
  documentId: string;
  provesIncome: boolean;
  /** Prihod sa profila; `null` kada nije unet. */
  declaredIncome: number | null;
  role: string;
}

/** Odobravanje ili odbijanje dokumenta; za odbijanje je obavezan razlog. */
export function DocumentReview({
  documentId,
  provesIncome,
  declaredIncome,
  role,
}: DocumentReviewProps) {
  const verify = useVerifyDocument();
  const [isRejecting, setIsRejecting] = useState(false);

  const handleReject = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const reason = String(
      new FormData(event.currentTarget).get("reason"),
    ).trim();
    if (reason) verify.mutate({ id: documentId, status: "rejected", reason });
  };

  const missingIncome = provesIncome && declaredIncome === null;

  return (
    <div>
      {provesIncome && !isRejecting && (
        <p className="mb-3 max-w-prose">
          {declaredIncome === null ? (
            "Korisnik nije uneo prihod na profilu, pa nema šta da se potvrdi."
          ) : (
            <>
              Na profilu piše{" "}
              <strong>
                {formatMoney(declaredIncome)}{" "}
                {role === "business" ? "EBITDA godišnje" : "prihoda mesečno"}
              </strong>
              . Odobrite samo ako dokument pokazuje isti iznos.
            </>
          )}
        </p>
      )}
      {isRejecting ? (
        <form onSubmit={handleReject} className="max-w-xl space-y-3">
          <Input
            label="Razlog, koji korisnik vidi uz dokument"
            name="reason"
            required
            pattern=".*\S.*"
            autoFocus
            placeholder="Slika nije čitka"
          />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" variant="danger" isLoading={verify.isPending}>
              Odbijte dokument
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsRejecting(false)}
              disabled={verify.isPending}
            >
              Odustanite
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={() =>
              verify.mutate({
                id: documentId,
                status: "verified",
                confirmedIncome: provesIncome
                  ? (declaredIncome ?? undefined)
                  : undefined,
              })
            }
            isLoading={verify.isPending}
            disabled={missingIncome}
          >
            Odobrite
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsRejecting(true)}
            disabled={verify.isPending}
          >
            Odbijte
          </Button>
        </div>
      )}
      {verify.error && (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {getApiErrorMessage(verify.error, "Dokument nije obrađen.")}
        </p>
      )}
    </div>
  );
}
