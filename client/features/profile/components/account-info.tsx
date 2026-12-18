"use client";

import React from "react";
import { Mail, Shield } from "lucide-react";

interface AccountInfoProps {
  email: string;
  userRole: string;
}

export function AccountInfo({ email, userRole }: AccountInfoProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm text-slate-900">
      <h3 className="text-xs uppercase tracking-wider font-bold text-slate-500">
        Podaci o nalogu
      </h3>
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-xs">
          <Mail className="h-4 w-4 text-slate-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Email adresa
            </p>
            <p className="text-slate-900 font-semibold truncate">{email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <Shield className="h-4 w-4 text-slate-400 shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              Sistemska uloga
            </p>
            <p className="text-slate-900 font-semibold">
              {userRole === "business"
                ? "Kompanija / Pravno lice"
                : "Fizičko lice"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
