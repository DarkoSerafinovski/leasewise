/**
 * Zajednički stil redova forme imovine. Obe varijante koriste tokene teme:
 * `light` je istaknut red (forma za kreiranje), `dark` diskretniji red unutar
 * kartice (forma za izmenu). Naziv `tone` je zadržan zbog postojećih poziva.
 */
export type RowTone = "light" | "dark";

export const ROW_CONTAINER: Record<RowTone, string> = {
  light:
    "flex flex-col lg:flex-row items-stretch lg:items-end gap-4 border-b border-border pb-5",
  dark: "flex flex-col lg:flex-row items-stretch lg:items-end gap-4 border-b border-border pb-5",
};

export const ROW_REMOVE_BUTTON: Record<RowTone, string> = {
  light:
    "h-11 w-11 p-0 shrink-0 bg-card hover:bg-danger-soft border-border hover:border-danger-border text-muted-foreground hover:text-danger transition-colors",
  dark: "h-11 w-11 p-0 shrink-0 text-muted-foreground hover:text-danger hover:bg-danger-soft border-border hover:border-danger-border",
};

/** Opcije select-a, sa onemogućenim vrednostima već izabranim u drugim redovima. */
export function optionsExcludingOthers<T extends string | number>(
  options: { value: T; label: string }[],
  selected: ReadonlyArray<T | string | number | "">,
  index: number,
) {
  const taken = new Set(
    selected.filter((_, i) => i !== index).map((v) => String(v)),
  );
  return options.map((opt) => ({
    value: String(opt.value),
    label: opt.label,
    disabled: taken.has(String(opt.value)),
  }));
}

/** Prazan unos ostaje "", inače broj. */
export const toNumberOrEmpty = (raw: string): number | "" =>
  raw === "" ? "" : Number(raw);
