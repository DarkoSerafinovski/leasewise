import type { FuelType, VehicleCostRequest } from "./types/vehicle-cost";

export type NumericFieldName = Exclude<
  keyof VehicleCostRequest,
  | "fuelType"
  | "months"
  | "operatingLeaseIncludesServices"
  | "investmentReturnPct"
>;

export interface NumericField {
  name: NumericFieldName;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  /** Obavezno polje; ostala server zamenjuje procenom. */
  required?: boolean;
}

/** Granice su iste kao u `CalculateVehicleCostDto` na serveru. */
export const MAIN_FIELDS: NumericField[] = [
  {
    name: "price",
    label: "Cena vozila",
    unit: "€",
    min: 1000,
    max: 1000000,
    step: 100,
    required: true,
  },
  {
    name: "vehicleAgeYears",
    label: "Starost (0 je novo)",
    unit: "god.",
    min: 0,
    max: 30,
    step: 1,
    required: true,
  },
  {
    name: "annualKm",
    label: "Koliko vozite godišnje",
    unit: "km",
    min: 1000,
    max: 100000,
    step: 500,
    required: true,
  },
  {
    name: "downPaymentPct",
    label: "Učešće",
    unit: "%",
    min: 0,
    max: 90,
    step: 5,
    required: true,
  },
];

export const COST_FIELDS: NumericField[] = [
  {
    name: "consumptionPer100Km",
    label: "Potrošnja na 100 km",
    unit: "l",
    min: 0,
    max: 60,
    step: 0.1,
  },
  {
    name: "energyPrice",
    label: "Cena goriva",
    unit: "€/l",
    min: 0,
    max: 10,
    step: 0.01,
  },
  {
    name: "annualMaintenance",
    label: "Servisi godišnje",
    unit: "€",
    min: 0,
    max: 50000,
    step: 10,
  },
  {
    name: "annualTires",
    label: "Gume godišnje",
    unit: "€",
    min: 0,
    max: 20000,
    step: 10,
  },
  {
    name: "annualRegistration",
    label: "Registracija godišnje",
    unit: "€",
    min: 0,
    max: 20000,
    step: 10,
  },
  {
    name: "annualKasko",
    label: "Kasko godišnje",
    unit: "€",
    min: 0,
    max: 50000,
    step: 10,
  },
  {
    name: "residualValue",
    label: "Vrednost auta na kraju",
    unit: "€",
    min: 0,
    max: 1000000,
    step: 100,
  },
];

export const FINANCE_FIELDS: NumericField[] = [
  {
    name: "loanRatePct",
    label: "Kamata na kredit",
    unit: "%",
    min: 0,
    max: 40,
    step: 0.05,
  },
  {
    name: "financialLeaseRatePct",
    label: "Kamata na finansijski lizing",
    unit: "%",
    min: 0,
    max: 40,
    step: 0.05,
  },
  {
    name: "processingFeePct",
    label: "Trošak obrade",
    unit: "%",
    min: 0,
    max: 10,
    step: 0.1,
  },
  {
    name: "operatingLeaseMonthly",
    label: "Rata operativnog lizinga",
    unit: "€",
    min: 0,
    max: 50000,
    step: 10,
  },
  {
    name: "operatingLeaseDownPayment",
    label: "Učešće za operativni lizing",
    unit: "€",
    min: 0,
    max: 1000000,
    step: 100,
  },
];

const ALL_FIELDS = [...MAIN_FIELDS, ...COST_FIELDS, ...FINANCE_FIELDS];

/** Do 60 meseci, jer duže operativni lizing i keš kredit uglavnom ne postoje. */
export const MONTH_OPTIONS = [24, 36, 48, 60];

export const FUEL_OPTIONS: FuelType[] = [
  "petrol",
  "diesel",
  "hybrid",
  "electric",
];

/** Vrednosti polja su tekst, da prazno polje ne postane nula. */
export interface CalculatorForm {
  values: Partial<Record<NumericFieldName, string>>;
  fuelType: FuelType;
  months: number;
  operatingLeaseIncludesServices: boolean;
}

export const INITIAL_FORM: CalculatorForm = {
  values: {
    price: "20000",
    vehicleAgeYears: "0",
    annualKm: "15000",
    downPaymentPct: "20",
  },
  fuelType: "petrol",
  months: 48,
  operatingLeaseIncludesServices: false,
};

const parse = (value: string | undefined): number | undefined => {
  const text = value?.trim().replace(",", ".");
  return text ? Number(text) : undefined;
};

export type FieldErrors = Partial<Record<NumericFieldName, string>>;

/** Proverava unos i pravi telo zahteva; `request` postoji samo bez grešaka. */
export function readForm(form: CalculatorForm): {
  errors: FieldErrors;
  request: VehicleCostRequest | null;
} {
  const errors: FieldErrors = {};
  const numbers: Partial<Record<NumericFieldName, number>> = {};

  for (const field of ALL_FIELDS) {
    const value = parse(form.values[field.name]);
    if (value === undefined && !field.required) continue;
    if (
      value === undefined ||
      !Number.isFinite(value) ||
      value < field.min ||
      value > field.max ||
      (field.name === "vehicleAgeYears" && !Number.isInteger(value))
    ) {
      const format = (limit: number) => limit.toLocaleString("sr-RS");
      errors[field.name] =
        `Unesite broj od ${format(field.min)} do ${format(field.max)}.`;
      continue;
    }
    numbers[field.name] = value;
  }

  const { price, vehicleAgeYears, annualKm, downPaymentPct } = numbers;
  for (const name of ["residualValue", "operatingLeaseDownPayment"] as const) {
    const value = numbers[name];
    if (price !== undefined && value !== undefined && value > price) {
      errors[name] = "Ne može biti više od cene vozila.";
    }
  }

  if (
    Object.keys(errors).length > 0 ||
    price === undefined ||
    vehicleAgeYears === undefined ||
    annualKm === undefined ||
    downPaymentPct === undefined
  ) {
    return { errors, request: null };
  }

  return {
    errors,
    request: {
      ...numbers,
      price,
      vehicleAgeYears,
      annualKm,
      downPaymentPct,
      fuelType: form.fuelType,
      months: form.months,
      operatingLeaseIncludesServices: form.operatingLeaseIncludesServices,
    },
  };
}
