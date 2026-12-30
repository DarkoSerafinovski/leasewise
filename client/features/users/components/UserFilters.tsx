import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Segmented, TextButton } from "@/features/admin/components/admin-ui";
import type { UserRole, UsersFilterParams } from "../types/Users";

export const DEFAULT_FILTERS: UsersFilterParams = {
  page: 1,
  per_page: 20,
  sortBy: "created_at",
  sortOrder: "DESC",
};

type Kind = "all" | UserRole;
type TextKey = "first_name" | "last_name" | "company_name";
type AmountKey =
  | "min_monthly_income"
  | "max_monthly_income"
  | "min_annual_revenue"
  | "max_annual_revenue"
  | "min_ebitda";
type FlagKey = "is_permanently_employed" | "is_tax_payer";

interface KindFields {
  texts: [TextKey, string][];
  amounts: [AmountKey, string][];
  flag: [FlagKey, string];
  sorts: { value: string; label: string }[];
}

const FIELDS: Partial<Record<UserRole, KindFields>> = {
  individual: {
    texts: [
      ["first_name", "Ime"],
      ["last_name", "Prezime"],
    ],
    amounts: [
      ["min_monthly_income", "Mesečni prihod od (€)"],
      ["max_monthly_income", "Mesečni prihod do (€)"],
    ],
    flag: ["is_permanently_employed", "Ugovor na neodređeno"],
    sorts: [
      { value: "last_name:ASC", label: "Po prezimenu" },
      { value: "monthly_net_income:DESC", label: "Najveći prihod" },
    ],
  },
  business: {
    texts: [["company_name", "Naziv firme"]],
    amounts: [
      ["min_annual_revenue", "Godišnji prihod od (€)"],
      ["max_annual_revenue", "Godišnji prihod do (€)"],
      ["min_ebitda", "EBITDA od (€)"],
    ],
    flag: ["is_tax_payer", "U sistemu PDV-a"],
    sorts: [
      { value: "company_name:ASC", label: "Po nazivu" },
      { value: "annual_revenue:DESC", label: "Najveći prihod" },
    ],
  },
};

const SORTS = [
  { value: "created_at:DESC", label: "Najnoviji nalozi" },
  { value: "created_at:ASC", label: "Najstariji nalozi" },
];

const YES_NO = [
  { value: "", label: "Svejedno" },
  { value: "true", label: "Da" },
  { value: "false", label: "Ne" },
];

const toFlag = (value: string) => (value === "" ? undefined : value === "true");

interface UserFiltersProps {
  filters: UsersFilterParams;
  onChange: (filters: UsersFilterParams) => void;
}

export function UserFilters({ filters, onChange }: UserFiltersProps) {
  const set = (changes: Partial<UsersFilterParams>) =>
    onChange({ ...filters, ...changes, page: 1 });
  const fields = filters.role && FIELDS[filters.role];
  const isFiltered =
    JSON.stringify(filters) !==
    JSON.stringify({ ...DEFAULT_FILTERS, page: filters.page });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-5">
        <Segmented<Kind>
          legend="Vrsta naloga"
          name="user-kind"
          options={{
            all: "Svi",
            individual: "Fizička lica",
            business: "Firme",
            partner: "Partneri",
            salon: "Saloni",
          }}
          value={filters.role ?? "all"}
          // Filteri jedne vrste ne važe za drugu, pa se brišu.
          onChange={(kind) =>
            onChange({
              ...DEFAULT_FILTERS,
              email: filters.email,
              isActive: filters.isActive,
              role: kind === "all" ? undefined : kind,
            })
          }
        />
        {isFiltered && (
          <TextButton onClick={() => onChange(DEFAULT_FILTERS)}>
            Poništite filtere
          </TextButton>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <Input
          label="Email"
          type="search"
          value={filters.email ?? ""}
          onChange={(e) => set({ email: e.target.value || undefined })}
        />
        <Select
          label="Stanje naloga"
          value={filters.isActive === undefined ? "" : String(filters.isActive)}
          onChange={(e) => set({ isActive: toFlag(e.target.value) })}
          options={[
            { value: "", label: "Svi" },
            { value: "true", label: "Uključeni" },
            { value: "false", label: "Isključeni" },
          ]}
        />
        <Select
          label="Redosled"
          value={`${filters.sortBy}:${filters.sortOrder}`}
          onChange={(e) => {
            const [sortBy, sortOrder] = e.target.value.split(":");
            set({ sortBy, sortOrder: sortOrder as "ASC" | "DESC" });
          }}
          options={[...SORTS, ...(fields?.sorts ?? [])]}
        />
        {fields && (
          <>
            {fields.texts.map(([key, label]) => (
              <Input
                key={key}
                label={label}
                value={filters[key] ?? ""}
                onChange={(e) => set({ [key]: e.target.value || undefined })}
              />
            ))}
            {filters.role === "individual" && (
              <Select
                label="Zaposlenje"
                value={filters.employment_status ?? ""}
                onChange={(e) =>
                  set({ employment_status: e.target.value || undefined })
                }
                options={[
                  { value: "", label: "Svejedno" },
                  { value: "employed", label: "Zaposleni" },
                  { value: "self_employed", label: "Preduzetnici" },
                  { value: "unemployed", label: "Bez zaposlenja" },
                ]}
              />
            )}
            <Select
              label={fields.flag[1]}
              value={
                filters[fields.flag[0]] === undefined
                  ? ""
                  : String(filters[fields.flag[0]])
              }
              onChange={(e) =>
                set({ [fields.flag[0]]: toFlag(e.target.value) })
              }
              options={YES_NO}
            />
            {fields.amounts.map(([key, label]) => (
              <Input
                key={key}
                label={label}
                type="number"
                min="0"
                value={filters[key] ?? ""}
                onChange={(e) =>
                  set({
                    [key]:
                      e.target.value === ""
                        ? undefined
                        : Number(e.target.value),
                  })
                }
              />
            ))}
          </>
        )}
      </div>
    </div>
  );
}
