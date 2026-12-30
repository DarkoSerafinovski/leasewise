import { Button } from "@/components/ui/Button";
import {
  NoteList,
  ReportSection,
} from "@/features/simulation-result/components/report/ReportSection";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import { useExplanation, useWriteExplanation } from "../hooks/useExplanation";

/** Rezultat ispričan rečima. AI se zove samo na dugme, zbog limita. */
export function ExplanationSection({ simulationId }: { simulationId: string }) {
  const { data: explanation, error } = useExplanation(simulationId);
  const writing = useWriteExplanation(simulationId);

  if (!explanation) {
    return (
      <ReportSection title="Šta ovo znači za vas">
        {error ? (
          <p role="alert">
            {getApiErrorMessage(error, "Objašnjenje trenutno nije dostupno.")}
          </p>
        ) : (
          <div
            className="h-48 animate-pulse bg-muted"
            role="status"
            aria-label="Učitavanje objašnjenja"
          />
        )}
      </ReportSection>
    );
  }

  const isWrittenByAi = explanation.source === "ai";
  const { limit, remaining, renewsOn } = explanation.quota;
  const canAsk = !isWrittenByAi && remaining > 0;
  return (
    <ReportSection
      title="Šta ovo znači za vas"
      description={explanation.summary}
      badge={
        canAsk && (
          <Button
            variant="outline"
            size="sm"
            isLoading={writing.isPending}
            onClick={() => writing.mutate()}
          >
            {writing.isPending ? "Pišemo..." : "Objasni jednostavnije (AI)"}
          </Button>
        )
      }
    >
      {writing.isError && (
        <p role="alert" className="font-semibold text-danger">
          {getApiErrorMessage(
            writing.error,
            "AI trenutno ne može da odgovori. Pokušajte ponovo kasnije.",
          )}
        </p>
      )}
      {canAsk && (
        <p className="text-subtle">
          Ovog meseca imate još {remaining} od {limit} AI objašnjenja. Troši ih
          i „Objašnjenje (PDF)“, a već napisan tekst se ne broji ponovo.
        </p>
      )}
      {!isWrittenByAi && limit > 0 && remaining === 0 && (
        <p role="status" className="border-2 border-border p-5">
          <strong>
            Iskoristili ste AI objašnjenja za ovaj mesec ({limit}).
          </strong>{" "}
          Nova dobijate {formatDate(renewsOn)} Ispod je naše objašnjenje, sa
          istim brojevima.
        </p>
      )}
      {canAsk && writing.data?.source === "template" && (
        <p role="status" className="border-2 border-warning p-5 font-semibold">
          AI trenutno nije dostupan, pa ovaj pokušaj nije potrošen. Ispod je
          naše objašnjenje, sa istim brojevima.
        </p>
      )}
      <div
        className="grid gap-x-12 gap-y-6 lg:grid-cols-3"
        aria-busy={writing.isPending}
      >
        {explanation.sections.map(({ title, paragraphs }) => (
          <div key={title}>
            <h3 className="text-xl font-extrabold tracking-tight">{title}</h3>
            <div className="mt-3 max-w-prose space-y-3">
              {paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        ))}
      </div>
      {isWrittenByAi && (
        <NoteList
          notes={[
            "Tekst je napisao AI na osnovu naših brojeva. Zaključak i iznose računa LeaseWise, a tekst nije finansijski savet.",
          ]}
        />
      )}
    </ReportSection>
  );
}
