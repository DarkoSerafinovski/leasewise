interface DashboardHeaderProps {
  userDisplayName: string;
  isBusiness: boolean;
}

export function DashboardHeader({
  userDisplayName,
  isBusiness,
}: DashboardHeaderProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-900 pb-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight text-white">
          Dobrodošli nazad,{" "}
          <span className="text-emerald-400">{userDisplayName}</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          {isBusiness
            ? "Pregled parametara profitabilnosti Vašeg pravnog lica."
            : "Pregled lične likvidnosti i kreditne sposobnosti."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold tracking-wider bg-slate-900 border border-slate-800 text-slate-400 uppercase">
          Sistem: {isBusiness ? "Business Profile" : "Individual Profile"}
        </span>
      </div>
    </div>
  );
}
