import React from "react";
import { UsersFilterParams } from "../types/Users";
import { Select } from "@/components/ui/Select";
import { Input } from "@/components/ui/Input";
import { Building2, DollarSign, TrendingUp, User } from "lucide-react";

interface UserFilterAdvancedProps {
  filters: UsersFilterParams;
  userCategory: "all" | "individual" | "business";
  onFilterChange: <K extends keyof UsersFilterParams>(
    key: K,
    value: UsersFilterParams[K],
  ) => void;
}

export const UserFilterAdvanced: React.FC<UserFilterAdvancedProps> = ({
  filters,
  userCategory,
  onFilterChange,
}) => {
  return (
    <div className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-fadeIn">
      {/* Status aktivnosti */}
      <Select
        label="Status naloga"
        options={[
          { value: "", label: "Svi statusi" },
          { value: "true", label: "Aktivni" },
          { value: "false", label: "Neaktivni" },
        ]}
        value={filters.isActive === undefined ? "" : String(filters.isActive)}
        onChange={(e) =>
          onFilterChange(
            "isActive",
            e.target.value === "" ? undefined : e.target.value === "true",
          )
        }
        className="py-2! text-xs!"
      />

      {/* Fizička lica polja */}

      {userCategory === "individual" && (
        <>
          <Input
            label="Ime"
            icon={User}
            type="text"
            placeholder="Unesi ime..."
            value={filters.first_name || ""}
            onChange={(e) => onFilterChange("first_name", e.target.value)}
            className="py-2! text-xs!"
          />
          <Input
            label="Prezime"
            icon={User}
            type="text"
            placeholder="Unesi prezime..."
            value={filters.last_name || ""}
            onChange={(e) => onFilterChange("last_name", e.target.value)}
            className="py-2! text-xs!"
          />
          <Select
            label="Status zaposlenja"
            options={[
              { value: "", label: "Svi statusi" },
              { value: "employed", label: "Zaposlen" },
              { value: "self_employed", label: "Preduzetnik / Samozaposlen" },
              { value: "unemployed", label: "Nezaposlen" },
            ]}
            value={filters.employment_status || ""}
            onChange={(e) =>
              onFilterChange(
                "employment_status",
                e.target.value === "" ? undefined : e.target.value,
              )
            }
            className="py-2! text-xs!"
          />
          <Select
            label="Stalno zaposlen"
            options={[
              { value: "", label: "Svejedno" },
              { value: "true", label: "Da" },
              { value: "false", label: "Ne" },
            ]}
            value={
              filters.is_permanently_employed === undefined
                ? ""
                : String(filters.is_permanently_employed)
            }
            onChange={(e) =>
              onFilterChange(
                "is_permanently_employed",
                e.target.value === "" ? undefined : e.target.value === "true",
              )
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Min. mesečni prihod"
            icon={DollarSign}
            type="number"
            placeholder="0"
            value={filters.min_monthly_income || ""}
            onChange={(e) =>
              onFilterChange(
                "min_monthly_income",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Max. mesečni prihod"
            icon={DollarSign}
            type="number"
            placeholder="0"
            value={filters.max_monthly_income || ""}
            onChange={(e) =>
              onFilterChange(
                "max_monthly_income",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
        </>
      )}

      {/* Pravna lica polja */}

      {userCategory === "business" && (
        <>
          <Input
            label="Naziv kompanije"
            icon={Building2}
            type="text"
            placeholder="Naziv firme..."
            value={filters.company_name || ""}
            onChange={(e) => onFilterChange("company_name", e.target.value)}
            className="py-2! text-xs!"
          />
          <Select
            label="Poreski obveznik"
            options={[
              { value: "", label: "Svejedno" },
              { value: "true", label: "Da" },
              { value: "false", label: "Ne" },
            ]}
            value={
              filters.is_tax_payer === undefined
                ? ""
                : String(filters.is_tax_payer)
            }
            onChange={(e) =>
              onFilterChange(
                "is_tax_payer",
                e.target.value === "" ? undefined : e.target.value === "true",
              )
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Min. godišnji prihod"
            icon={TrendingUp}
            type="number"
            placeholder="0"
            value={filters.min_annual_revenue || ""}
            onChange={(e) =>
              onFilterChange(
                "min_annual_revenue",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Max. godišnji prihod"
            icon={TrendingUp}
            type="number"
            placeholder="0"
            value={filters.max_annual_revenue || ""}
            onChange={(e) =>
              onFilterChange(
                "max_annual_revenue",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
          <Input
            label="Min. EBITDA"
            icon={DollarSign}
            type="number"
            placeholder="0"
            value={filters.min_ebitda || ""}
            onChange={(e) =>
              onFilterChange(
                "min_ebitda",
                e.target.value ? Number(e.target.value) : undefined,
              )
            }
            className="py-2! text-xs!"
          />
        </>
      )}

      {/* Sortiranje */}
      <Select
        label="Sortiraj po"
        options={[
          { value: "created_at", label: "Datum kreiranja" },
          ...(userCategory === "individual"
            ? [
                { value: "first_name", label: "Ime" },
                { value: "last_name", label: "Prezime" },
                { value: "monthly_net_income", label: "Mesečni prihod" },
              ]
            : []),
          ...(userCategory === "business"
            ? [
                { value: "company_name", label: "Naziv kompanije" },
                { value: "annual_revenue", label: "Godišnji prihod" },
                { value: "ebitda", label: "EBITDA" },
              ]
            : []),
        ]}
        value={filters.sortBy || "created_at"}
        onChange={(e) => onFilterChange("sortBy", e.target.value)}
        className="py-2! text-xs!"
      />

      {/* Smer sortiranja */}
      <Select
        label="Smer sortiranja"
        options={[
          { value: "DESC", label: "Silazno (Najnovije/Najveće)" },
          { value: "ASC", label: "Uzlazno (Najstarije/Najmanje)" },
        ]}
        value={filters.sortOrder || "DESC"}
        onChange={(e) =>
          onFilterChange("sortOrder", e.target.value as "ASC" | "DESC")
        }
        className="py-2! text-xs!"
      />
    </div>
  );
};
