import Hero from "../components/Hero";
import SimulationGuide from "../components/SimulationGuide";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
      <Hero />
      <SimulationGuide />
    </main>
  );
}
