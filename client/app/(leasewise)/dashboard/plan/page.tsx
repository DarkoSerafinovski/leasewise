import { Suspense } from "react";
import FinancialPlanView from "@/features/financial-plan/page/FinancialPlanView";

export default function FinancialPlanPage() {
  return (
    <Suspense>
      <FinancialPlanView />
    </Suspense>
  );
}
