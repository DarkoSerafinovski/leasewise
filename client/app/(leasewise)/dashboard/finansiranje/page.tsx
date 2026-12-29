import { Suspense } from "react";
import FinancingsView from "@/features/financing/page/FinancingsView";

export default function FinancingsPage() {
  return (
    <Suspense>
      <FinancingsView />
    </Suspense>
  );
}
