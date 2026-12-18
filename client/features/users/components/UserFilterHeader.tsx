import React from "react";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import { UserRole } from "../types/Users";
import { Input } from "@/components/ui/Input"; // Prilagodi putanju do tvoje Input komponente ako je drugačija
import { Button } from "@/components/ui/Button"; // Prilagodi putanju do tvoje Button komponente ako je drugačija

interface UserFilterHeaderProps {
  searchEmail: string;
  onEmailChange: (email: string) => void;
  userCategory: "all" | "individual" | "business";
  onCategoryChange: (category: "all" | "individual" | "business") => void;
  onRoleFilterChange: (role: UserRole | undefined) => void;
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
  onReset: () => void;
}

export const UserFilterHeader: React.FC<UserFilterHeaderProps> = ({
  searchEmail,
  onEmailChange,
  userCategory,
  onCategoryChange,
  onRoleFilterChange,
  showAdvanced,
  onToggleAdvanced,
  onReset,
}) => {
  return (
    <div className="flex flex-col md:flex-row items-center gap-3 justify-between">
      <div className="w-full md:w-80">
        <Input
          label=""
          icon={Search}
          type="text"
          placeholder="Pretraži po emailu..."
          value={searchEmail}
          onChange={(e) => onEmailChange(e.target.value)}
          className="py-2 text-xs"
        />
      </div>

      <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 p-1 rounded-xl w-full md:w-auto">
        <button
          onClick={() => {
            onCategoryChange("all");
            onRoleFilterChange(undefined);
          }}
          className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            userCategory === "all"
              ? "bg-white text-cyan-700 border border-cyan-200 shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Svi
        </button>
        <button
          onClick={() => {
            onCategoryChange("individual");
            onRoleFilterChange("individual");
          }}
          className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            userCategory === "individual"
              ? "bg-white text-violet-700 border border-violet-200 shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Fizička lica
        </button>
        <button
          onClick={() => {
            onCategoryChange("business");
            onRoleFilterChange("business");
          }}
          className={`flex-1 md:flex-none px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            userCategory === "business"
              ? "bg-white text-emerald-700 border border-emerald-200 shadow-2xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Pravna lica
        </button>
      </div>

      <div className="flex items-center gap-2 w-full md:w-auto justify-end">
        <Button
          variant={showAdvanced ? "primary" : "secondary"}
          onClick={onToggleAdvanced}
          className={`w-auto! py-2! px-3! text-xs! rounded-xl! ${
            showAdvanced
              ? "bg-cyan-50! border! border-cyan-200! text-cyan-700! shadow-none! hover:scale-100"
              : "bg-white! border! border-slate-300! text-slate-700! hover:bg-slate-50! shadow-none! hover:scale-100"
          }`}
        >
          <SlidersHorizontal size={14} />
          <span>Filteri</span>
        </Button>

        <Button
          variant="secondary"
          onClick={() => {
            onReset();
            onCategoryChange("all");
          }}
          title="Resetuj filtere"
          className="w-auto! p-2! bg-white! border! border-slate-300! text-slate-600! hover:text-slate-900! hover:bg-slate-50! rounded-xl! shadow-none! hover:scale-100"
        >
          <RotateCcw size={14} />
        </Button>
      </div>
    </div>
  );
};
