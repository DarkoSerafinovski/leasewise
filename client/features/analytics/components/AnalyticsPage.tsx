import type { ReactNode } from "react";
import {
  AdminPage,
  LoadingBlock,
  Segmented,
} from "@/features/admin/components/admin-ui";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDate } from "@/lib/format";
import type { PeriodDays } from "../types";

const PERIODS = {
  "30": "30 dana",
  "91": "3 meseca",
  "364": "Godinu dana",
} satisfies Record<PeriodDays, string>;

export function AnalyticsSection({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="bg-muted px-5 py-6 sm:px-9 sm:py-8">
      <h2 className="text-2xl leading-tight font-extrabold tracking-tight">
        {title}
      </h2>
      {lead && <p className="mt-1 max-w-prose text-subtle">{lead}</p>}
      <div className="mt-4 space-y-8">{children}</div>
    </section>
  );
}

interface AnalyticsPageProps<T> {
  lead: string;
  days: PeriodDays;
  onDaysChange: (days: PeriodDays) => void;
  query: { data?: T; error: Error | null; isPlaceholderData: boolean };
  children: (data: T) => ReactNode;
}

/** Zajednički okvir: naslov, izbor perioda i od kada se posete broje. */
export function AnalyticsPage<T extends { visitsSince: string | null }>({
  lead,
  days,
  onDaysChange,
  query: { data, error, isPlaceholderData },
  children,
}: AnalyticsPageProps<T>) {
  return (
    <AdminPage
      title="Statistika"
      lead={lead}
      error={
        error && getApiErrorMessage(error, "Statistiku nije moguće učitati.")
      }
    >
      <Segmented
        legend="Period"
        name="days"
        options={PERIODS}
        value={days}
        onChange={onDaysChange}
      />
      {!data && !error && <LoadingBlock />}
      {data && (
        <div
          aria-busy={isPlaceholderData}
          className={`space-y-5 ${isPlaceholderData ? "opacity-60" : ""}`}
        >
          {children(data)}
          <p className="max-w-prose pt-3 text-subtle">
            Čuva se samo koliko je puta nešto otvoreno tog dana, bez imena,
            uređaja i IP adrese. Zato isti kupac može biti izbrojan više puta.
            {data.visitsSince &&
              ` Otvaranja se broje od ${formatDate(data.visitsSince)}`}
          </p>
        </div>
      )}
    </AdminPage>
  );
}
