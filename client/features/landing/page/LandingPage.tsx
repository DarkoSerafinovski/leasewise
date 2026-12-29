"use client";

import { PublicShell } from "@/components/public/PublicShell";
import { AffordabilityLink } from "../components/AffordabilityLink";
import { Hero } from "../components/Hero";
import { SimulationKinds } from "../components/SimulationKinds";
import { TwoRoads } from "../components/TwoRoads";
import { useSimulationPreview } from "../hooks";

export default function LandingPage() {
  const preview = useSimulationPreview();

  return (
    <PublicShell>
      <main>
        <Hero preview={preview} />
        <AffordabilityLink />
        <TwoRoads preview={preview} />
        <SimulationKinds />
      </main>
    </PublicShell>
  );
}
