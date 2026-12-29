import { CircleCheck, TriangleAlert } from "lucide-react";

/** Boju nasleđuje, pa radi i na plavoj kartici aktivnog portfolija. */
export function FitLabel({ fits }: { fits: boolean | null }) {
  if (fits === null) return null;
  const Icon = fits ? CircleCheck : TriangleAlert;
  return (
    <span className="flex items-center gap-1.5 font-semibold">
      <Icon className="h-5 w-5 shrink-0" aria-hidden />
      {fits ? "Odgovara vam" : "Rizičnije nego što želite"}
    </span>
  );
}
