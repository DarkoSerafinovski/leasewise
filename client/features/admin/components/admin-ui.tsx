import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface AdminPageProps {
  title: string;
  lead?: string;
  /** Dugme ili link desno od naslova. */
  action?: ReactNode;
  error?: string | null;
  children: ReactNode;
}

/** Okvir administratorske strane: naslov, glavna radnja i greška. */
export function AdminPage({
  title,
  lead,
  action,
  error,
  children,
}: AdminPageProps) {
  return (
    <div className="space-y-8 text-foreground">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
            {title}
          </h1>
          {lead && (
            <p className="mt-3 max-w-[60ch] text-lg text-subtle">{lead}</p>
          )}
        </div>
        {action}
      </div>
      {error && (
        <p role="alert" className="font-semibold text-danger">
          {error}
        </p>
      )}
      {children}
    </div>
  );
}

export function LoadingBlock() {
  return (
    <div
      aria-busy="true"
      className="min-h-72 animate-pulse bg-muted motion-reduce:animate-none"
    />
  );
}

export function EmptyBlock({ children }: { children: ReactNode }) {
  return <p className="bg-muted p-8 text-lg">{children}</p>;
}

/** Filteri iznad spiska. */
export function FilterPanel({ children }: { children: ReactNode }) {
  return <search className="block bg-muted p-5 sm:p-7">{children}</search>;
}

/** Spisak na mekoj podlozi, svaki red je zasebna celina. */
export function Rows({ children }: { children: ReactNode }) {
  return <ul className="grid gap-2">{children}</ul>;
}

interface RowProps {
  title: string;
  leading?: ReactNode;
  /** Podaci ispod naziva. */
  details?: ReactNode;
  /** Broj ili crtež u sredini reda. */
  aside?: ReactNode;
  actions: ReactNode;
  /** Poruke ispod reda. */
  children?: ReactNode;
}

export function Row({
  title,
  leading,
  details,
  aside,
  actions,
  children,
}: RowProps) {
  return (
    <li className="bg-muted px-5 py-4 sm:px-7">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <div className="flex min-w-0 grow basis-72 items-center gap-4">
          {leading}
          <div className="min-w-0">
            <h2 className="text-lg leading-snug font-bold [overflow-wrap:anywhere]">
              {title}
            </h2>
            {details && (
              <div className="[overflow-wrap:anywhere] text-subtle">
                {details}
              </div>
            )}
          </div>
        </div>
        {aside}
        <div className="flex flex-wrap gap-x-6">{actions}</div>
      </div>
      {children}
    </li>
  );
}

/** Kvadrat sa ikonom ispred naziva. */
export function RowIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-12 shrink-0 items-center justify-center bg-accent-strong"
    >
      <Icon className="h-6 w-6" />
    </span>
  );
}

interface TextButtonProps {
  onClick: () => void;
  /** Pun opis za čitače ekrana, kada se isto dugme ponavlja u svakom redu. */
  label?: string;
  children: ReactNode;
}

export function TextButton({ onClick, label, children }: TextButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="min-h-11 cursor-pointer font-bold underline decoration-2 underline-offset-4 hover:decoration-4"
    >
      {children}
    </button>
  );
}

interface SegmentedProps<T extends string> {
  legend: string;
  name: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}

/** Izbor jedne od nekoliko kratkih mogućnosti. */
export function Segmented<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: SegmentedProps<T>) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {(Object.keys(options) as T[]).map((option) => (
          <label
            key={option}
            className="flex min-h-12 cursor-pointer items-center border border-input bg-card px-4 font-semibold hover:border-foreground has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
              className="sr-only"
            />
            {options[option]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

interface CheckboxFieldProps {
  name: string;
  defaultChecked?: boolean;
  children: ReactNode;
}

export function CheckboxField({
  name,
  defaultChecked,
  children,
}: CheckboxFieldProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="h-5 w-5 accent-primary"
      />
      {children}
    </label>
  );
}
