"use client";

import React from "react";

interface LoanParametersCardProps {
  down_payment_pct: string;
  loanTermMonths: number;
  createdAt: string;
}

export const LoanParametersCard: React.FC<LoanParametersCardProps> = ({
  down_payment_pct,
  loanTermMonths,
  createdAt,
}) => {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3 shadow-sm text-slate-900">
      <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
        Uslovi
      </span>
      <h3 className="text-lg font-bold text-slate-900">Parametri pozajmice</h3>
      <div className="text-sm text-slate-600 space-y-1.5 pt-1">
        <p>
          Učešće:{" "}
          <span className="font-semibold text-slate-900">
            {down_payment_pct}%
          </span>
        </p>
        <p>
          Rok otplate:{" "}
          <span className="font-semibold text-slate-900">
            {loanTermMonths} meseci
          </span>
        </p>
        <p>
          Datum kreiranja:{" "}
          <span className="font-semibold text-slate-800">
            {new Date(createdAt).toLocaleDateString("sr-RS")}
          </span>
        </p>
      </div>
    </div>
  );
};
