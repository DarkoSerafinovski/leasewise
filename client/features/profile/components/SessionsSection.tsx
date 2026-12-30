import { Monitor, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Panel } from "@/components/ui/Panel";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDateTime } from "@/lib/format";
import { useEndSession, useSessions, type Session } from "../hooks/useSessions";

interface SessionRowProps {
  session: Session;
  isEnding: boolean;
  onEnd: () => void;
}

function SessionRow({ session, isEnding, onEnd }: SessionRowProps) {
  const device = session.device ?? "Nepoznat uređaj";
  const Icon = /Android|iOS|iPhone|iPad/.test(device) ? Smartphone : Monitor;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3">
      <Icon className="h-8 w-8 shrink-0" strokeWidth={1.75} aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="text-lg font-bold">{device}</p>
        <p className="text-subtle">
          {session.isCurrent
            ? "Ovaj uređaj"
            : `Poslednji put korišćen ${formatDateTime(session.lastUsedAt)}`}
        </p>
        <p className="text-subtle">
          Prijavljen {formatDateTime(session.startedAt)}
        </p>
      </div>
      {!session.isCurrent && (
        <Button
          variant="outline"
          size="sm"
          isLoading={isEnding}
          onClick={onEnd}
        >
          Odjavi<span className="sr-only">: {device}</span>
        </Button>
      )}
    </li>
  );
}

/** Uređaji na kojima je nalog otvoren, sa odjavom svakog osim ovog. */
export function SessionsSection() {
  const { data: sessions, isPending, error } = useSessions();
  const endSession = useEndSession();

  return (
    <Panel title="Prijavljeni uređaji" className="lg:col-span-2">
      <p className="mt-2 max-w-[60ch] text-subtle">
        Ako neki ne prepoznajete, odjavite ga i{" "}
        <a
          href="#lozinka"
          className="font-semibold underline underline-offset-4"
        >
          promenite lozinku
        </a>
        .
      </p>
      {error && (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {getApiErrorMessage(error, "Uređaje nije moguće učitati.")}
        </p>
      )}
      {endSession.error && (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {getApiErrorMessage(endSession.error, "Odjava nije uspela.")}
        </p>
      )}
      {isPending && (
        <div className="mt-3 min-h-24 animate-pulse bg-muted motion-reduce:animate-none" />
      )}
      {sessions && (
        <ul className="mt-3 grid gap-x-12 lg:grid-cols-2">
          {sessions.map((session) => (
            <SessionRow
              key={session.id}
              session={session}
              isEnding={
                endSession.isPending && endSession.variables === session.id
              }
              onEnd={() => endSession.mutate(session.id)}
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}
