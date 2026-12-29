import { useState } from "react";
import { useVehicleCost } from "@/features/vehicle-calculator/hooks/useVehicleCost";

export type SimulationMode = "self_funding" | "financed" | "cost";

export interface PreviewInput {
  price: number;
  months: number;
  downPaymentPct: number;
  annualKm: number;
  investmentReturnPct: number;
}

const INITIAL_INPUT: PreviewInput = {
  price: 20_000,
  months: 48,
  downPaymentPct: 20,
  annualKm: 15_000,
  investmentReturnPct: 8,
};

/** Jedan obračun za celu početnu: auto u zaglavlju i dva puta ispod njega. */
export function useSimulationPreview() {
  const [mode, setMode] = useState<SimulationMode>("self_funding");
  const [input, setInput] = useState(INITIAL_INPUT);
  const { data, isError } = useVehicleCost({
    ...input,
    vehicleAgeYears: 0,
    fuelType: "petrol",
  });

  return {
    mode,
    setMode,
    input,
    setField: (name: keyof PreviewInput, value: number) =>
      setInput((current) => ({ ...current, [name]: value })),
    result: data,
    isError,
  };
}

export type SimulationPreview = ReturnType<typeof useSimulationPreview>;
