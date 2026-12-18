import React from "react";
import {
  Mail,
  ArrowUpRight,
  Building2,
  Calendar,
  Sparkles,
} from "lucide-react";
import { User } from "../types/Users";
import { Button } from "@/components/ui/Button";

interface UserCardProps {
  user: User;
  onSelect: (id: string) => void;
}

export const UserCard: React.FC<UserCardProps> = ({ user, onSelect }) => {
  const isBusiness = user.role === "business";

  const firstName = user.individualProfile?.first_name?.trim() || "";
  const lastName = user.individualProfile?.last_name?.trim() || "";
  const individualFullName = `${firstName} ${lastName}`.trim();

  const displayName = isBusiness
    ? user.businessProfile?.company_name
    : individualFullName || "Nepoznat korisnik";

  return (
    <div className="group relative rounded-3xl p-[1px] transition-all duration-500 hover:scale-[1.015]">
      <div
        className={`absolute inset-0 rounded-3xl opacity-25 transition-opacity duration-500 group-hover:opacity-100 ${
          isBusiness
            ? "bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500"
            : "bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500"
        }`}
      />

      <div className="relative h-full rounded-[23px] bg-white p-6 border border-slate-200/80 shadow-sm group-hover:shadow-md flex flex-col justify-between overflow-hidden transition-shadow">
        <div
          className={`absolute -top-16 -right-16 w-36 h-36 rounded-full blur-3xl opacity-15 transition-all duration-700 group-hover:opacity-25 group-hover:scale-125 pointer-events-none ${
            isBusiness ? "bg-fuchsia-400" : "bg-cyan-400"
          }`}
        />

        <div>
          <div className="flex items-center justify-end mb-4">
            <div
              className={`flex items-center gap-1.5 text-[10px] font-mono font-bold px-3 py-1 rounded-full border tracking-widest uppercase ${
                isBusiness
                  ? "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200"
                  : "bg-cyan-50 text-cyan-700 border-cyan-200"
              }`}
            >
              {isBusiness ? <Building2 size={12} /> : <Sparkles size={12} />}
              <span>{user.role}</span>
            </div>
          </div>

          <div className="mb-6 flex items-center gap-3">
            <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
              {user.isActive && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                  user.isActive ? "bg-emerald-500" : "bg-rose-500"
                }`}
              />
            </span>

            <h3 className="font-extrabold text-slate-900 text-xl tracking-tight group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-slate-900 group-hover:to-slate-600 transition-all truncate">
              {displayName}
            </h3>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100 mb-6 text-xs">
            <div className="flex items-center gap-3 text-slate-700">
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 shrink-0">
                <Mail size={14} />
              </div>
              <span className="font-mono text-slate-700 truncate text-[12px]">
                {user.email}
              </span>
            </div>

            <div className="flex items-center gap-3 text-slate-600">
              <div className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 shrink-0">
                <Calendar size={14} />
              </div>
              <span className="text-slate-600 text-[12px]">
                Član od{" "}
                <strong className="text-slate-900 font-semibold">
                  {new Date(user.created_at).toLocaleDateString("sr-RS", {
                    month: "short",
                    year: "numeric",
                  })}
                </strong>
              </span>
            </div>
          </div>
        </div>

        <Button
          onClick={() => onSelect(user.id)}
          className={`w-full justify-between group/btn py-3 px-4 rounded-xl font-semibold text-xs tracking-wide transition-all duration-300 border shadow-2xs ${"bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-600 hover:text-white hover:border-cyan-600"}`}
        >
          <span>Pregled profila</span>
          <ArrowUpRight
            size={16}
            className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
          />
        </Button>
      </div>
    </div>
  );
};
