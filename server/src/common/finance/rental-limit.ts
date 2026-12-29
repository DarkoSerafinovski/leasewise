import type { FinancingWay } from './financing-comparison';
import { evaluatePlan, type FinancingPlan } from './financing-plan';

/**
 * Do koje mesečne zakupnine se zakup isplati više od kupovine.
 *
 * Zakup i kupovina imaju isto učešće, rok i portfolio. Traži se zakupnina uz
 * koju na kraju imate isto kao uz drugi način, a vozilo se kod zakupa vraća.
 * Troškovi servisa i osiguranja su isti u oba slučaja, pa ne menjaju granicu.
 * Kada ih zakupnina već sadrži, granica je viša baš za taj iznos.
 */
export interface RentalLimit {
  /** Najniža od granica: do nje je zakup bolji od svakog načina kupovine. */
  maxRent: number | null;
  /** Isto, uz upola manji prinos portfolija. */
  cautiousMaxRent: number | null;
  /** Učešće koje se daje i za zakup, u % cene. */
  downPaymentPct: number;
  /** Ista granica kada se za zakup ne daje učešće, a za kupovinu daje. */
  maxRentWithoutDownPayment: number | null;
  /** `null`: taj način je bolji od svakog zakupa. */
  byWay: { way: FinancingWay; maxRent: number | null }[];
  /** Servisi i osiguranje, mesečno. */
  servicesPerMonth: number;
  /** Zakupnina najpovoljnije ponude; `null` kada je nema. */
  offerRent: number | null;
}

export interface PurchaseWay {
  way: Exclude<FinancingWay, 'operating_lease'>;
  /** `null` za kupovinu za keš. */
  plan: FinancingPlan | null;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Najviša zakupnina uz koju se na kraju ima bar `target` u odnosu na keš. */
function findMaxRent(
  rental: FinancingPlan,
  returnPct: number,
  target: number,
): number | null {
  const isWorth = (rent: number) =>
    evaluatePlan({ ...rental, fixedPayment: rent }, returnPct)
      .advantageVsCash >= target;

  let low = 0;
  // Zakupnina kojom bi se dvaput platilo vozilo sigurno nije isplativa.
  let high = (2 * rental.assetPrice) / rental.months;
  if (!isWorth(low)) return null;
  for (let step = 0; step < 30; step++) {
    const middle = (low + high) / 2;
    if (isWorth(middle)) low = middle;
    else high = middle;
  }
  return low;
}

const lowest = (values: (number | null)[]): number | null =>
  values.reduce(
    (min, value) =>
      min === null || value === null ? null : Math.min(min, value),
    Infinity,
  );

export function buildRentalLimit(input: {
  /** Zakup za iste uslove; ratu zamenjuje tražena zakupnina. */
  rental: FinancingPlan;
  purchases: PurchaseWay[];
  expectedReturnPct: number;
  servicesPerMonth: number;
  offerRent: number | null;
}): RentalLimit | null {
  const { rental, purchases, expectedReturnPct } = input;
  if (purchases.length === 0 || rental.vehicleValueAt(rental.months) === null) {
    return null;
  }

  const limitsAt = (returnPct: number, plan = rental) =>
    purchases.map(({ way, plan: purchase }) => ({
      way,
      maxRent: findMaxRent(
        plan,
        returnPct,
        purchase ? evaluatePlan(purchase, returnPct).advantageVsCash : 0,
      ),
    }));
  // Naniže, da uz prikazanu zakupninu zakup stvarno ne gubi.
  const toEuros = (value: number | null) =>
    value === null ? null : Math.floor(value);
  const lowestLimit = (limits: { maxRent: number | null }[]) =>
    toEuros(lowest(limits.map(({ maxRent }) => maxRent)));

  const byWay = limitsAt(expectedReturnPct);
  const cautiousReturnPct = Math.min(expectedReturnPct, expectedReturnPct / 2);
  return {
    maxRent: lowestLimit(byWay),
    cautiousMaxRent: lowestLimit(limitsAt(cautiousReturnPct)),
    downPaymentPct: rental.downPaymentPct,
    maxRentWithoutDownPayment: lowestLimit(
      limitsAt(expectedReturnPct, { ...rental, downPaymentPct: 0 }),
    ),
    byWay: byWay.map(({ way, maxRent }) => ({
      way,
      maxRent: toEuros(maxRent),
    })),
    servicesPerMonth: round(input.servicesPerMonth),
    offerRent: input.offerRent === null ? null : round(input.offerRent),
  };
}
