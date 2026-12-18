import React from "react";
import { Edit3, Trash2, ShieldAlert, Award, Inbox } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ItemDisplayProps<T> {
  items: T[];
  type: "risks" | "experiences";
  onEdit: (item: T) => void;
  onDelete: (id: number) => void;
}

export function InvestmentProfileList<
  T extends {
    id: number;
    name: string;
    max_risk_score?: number;
    description?: string;
    access_level?: number;
  },
>({ items, type, onEdit, onDelete }: ItemDisplayProps<T>) {
  if (!items || items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center">
        <div className="h-12 w-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 mb-3 shadow-2xs">
          <Inbox className="h-6 w-6" />
        </div>
        <p className="text-sm font-semibold text-slate-700">
          {type === "risks"
            ? "Nema definisanih nivoa rizika"
            : "Nema definisanih nivoa iskustva"}
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Unesite prve parametre koristeći formu sa leve strane.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="group relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-300 transition-all shadow-2xs hover:shadow-sm"
        >
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                type === "risks"
                  ? "bg-amber-50 border-amber-200 text-amber-600"
                  : "bg-emerald-50 border-emerald-200 text-emerald-600"
              }`}
            >
              {type === "risks" ? (
                <ShieldAlert className="h-5 w-5" />
              ) : (
                <Award className="h-5 w-5" />
              )}
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-sm font-semibold text-slate-900 tracking-tight">
                  {item.name}
                </h3>
                {type === "risks" ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    Skor: {item.max_risk_score}
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Nivo: {item.access_level}
                  </span>
                )}
              </div>

              {type === "risks" && item.description && (
                <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                  {item.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 w-full sm:w-auto justify-end">
            <Button
              variant="primary"
              onClick={() => onEdit(item)}
              className="px-3! py-1.5! text-xs! rounded-xl! cursor-pointer"
            >
              <Edit3 className="h-3.5 w-3.5 text-slate-500" />
              <span>Izmeni</span>
            </Button>

            <Button
              variant="outline"
              onClick={() => onDelete(item.id)}
              className="px-3! py-1.5! text-xs! rounded-xl! border-rose-200! text-rose-700! hover:bg-rose-50! cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Obriši</span>
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
