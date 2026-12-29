import type { ReactNode } from "react";

interface ReportSectionProps {
  title: string;
  description?: string;
  badge?: ReactNode;
  children?: ReactNode;
}

export function ReportSection({
  title,
  description,
  badge,
  children,
}: ReportSectionProps) {
  return (
    <section className="space-y-7 border-t-2 border-foreground pt-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-3xl leading-tight font-extrabold tracking-tight">
            {title}
          </h2>
          {description && (
            <p className="mt-2 max-w-prose text-lg text-subtle">
              {description}
            </p>
          )}
        </div>
        {badge}
      </div>
      {children}
    </section>
  );
}

interface StatProps {
  label: string;
  value: string;
  hint?: string;
}

export function Stat({ label, value, hint }: StatProps) {
  return (
    <div className="min-w-0">
      <dt className="text-subtle">{label}</dt>
      <dd className="text-2xl font-extrabold tracking-tight wrap-break-word">
        {value}
      </dd>
      {hint && <dd className="text-sm text-subtle">{hint}</dd>}
    </div>
  );
}

export function NoteList({ notes }: { notes: string[] }) {
  if (notes.length === 0) return null;
  return (
    <ul className="max-w-prose space-y-1 text-sm text-muted-foreground">
      {notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  );
}
