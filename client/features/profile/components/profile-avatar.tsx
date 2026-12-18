"use client";

import React from "react";
import { User } from "lucide-react";

interface ProfileAvatarProps {
  displayName: string;
  isBusiness: boolean;
}

export function ProfileAvatar({ displayName, isBusiness }: ProfileAvatarProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center flex flex-col items-center shadow-sm text-slate-900">
      <div className="h-16 w-16 rounded-full bg-cyan-50 border border-cyan-200 flex items-center justify-center mb-4">
        <User className="h-8 w-8 text-cyan-600" />
      </div>
      <h2 className="text-base font-bold tracking-tight text-slate-900">
        {displayName}
      </h2>
      <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider mt-0.5">
        {isBusiness ? "Pravno Lice / Kompanija" : "Fizičko Lice"}
      </p>
    </div>
  );
}
