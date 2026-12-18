import React, { useState } from "react";
import { UsersFilterParams } from "../types/Users";
import { UserFilterHeader } from "./UserFilterHeader";
import { UserFilterAdvanced } from "./UserFilterAdvanced";

interface UserFilterBarProps {
  filters: UsersFilterParams;
  onFilterChange: <K extends keyof UsersFilterParams>(
    key: K,
    value: UsersFilterParams[K],
  ) => void;
  onReset: () => void;
}

export const UserFilterBar: React.FC<UserFilterBarProps> = ({
  filters,
  onFilterChange,
  onReset,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [userCategory, setUserCategory] = useState<
    "all" | "individual" | "business"
  >("all");

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 mb-6 shadow-sm space-y-4 text-slate-900">
      <UserFilterHeader
        searchEmail={filters.email || ""}
        onEmailChange={(email) => onFilterChange("email", email)}
        userCategory={userCategory}
        onCategoryChange={setUserCategory}
        onRoleFilterChange={(role) => onFilterChange("role", role)}
        showAdvanced={showAdvanced}
        onToggleAdvanced={() => setShowAdvanced(!showAdvanced)}
        onReset={onReset}
      />

      {showAdvanced && (
        <UserFilterAdvanced
          filters={filters}
          userCategory={userCategory}
          onFilterChange={onFilterChange}
        />
      )}
    </div>
  );
};
