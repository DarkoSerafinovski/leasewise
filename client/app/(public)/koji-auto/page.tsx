import type { Metadata } from "next";
import AffordableVehicles from "@/features/affordable-vehicles/page/AffordableVehicles";

export const metadata: Metadata = {
  title: "Koji auto mogu? | Leasewise",
  description:
    "Unesite ušteđevinu i mesečni iznos, pa pogledajte koje automobile možete da priuštite, sa učešćem, ratom, servisima i osiguranjem.",
};

export default function AffordableVehiclesPage() {
  return <AffordableVehicles />;
}
