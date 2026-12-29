import type { Metadata } from "next";
import VehicleCalculator from "@/features/vehicle-calculator/page/VehicleCalculator";

export const metadata: Metadata = {
  title: "Koliko vas auto stvarno košta? | Leasewise",
  description:
    "Izračunajte trošak automobila mesečno i po kilometru, sa gorivom, servisima, osiguranjem i padom vrednosti. Uporedite keš, kredit i lizing.",
};

export default function VehicleCalculatorPage() {
  return <VehicleCalculator />;
}
