import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import type { ProductCondition } from 'src/common/entities/product-condition.entity';

/**
 * Zajednička finansijska matematika (Korak 1A).
 *
 * KAMATNE STOPE, gde se koja koristi:
 * - Ugovorna (nominalna) godišnja stopa = `nominal_interest_rate`, a kod varijabilnih
 *   proizvoda se dodaje i `index_rate_ref.current_value` (npr. EURIBOR). Iz nje se
 *   računa **mesečna rata** (anuitet). Rata je ista u amortizaciji, simulacijama i
 *   proveri zaduženosti (DTI), jer banka u DTI meri baš ratu koju će klijent plaćati.
 * - `effective_interest_rate` (EKS) uključuje troškove obrade i služi samo za
 *   informisanje i poređenje proizvoda. **Ne koristi se** za obračun rate.
 */

/** Ispod ove vrednosti mesečna stopa se tretira kao 0% (linearna otplata). */
const ZERO_RATE_EPSILON = 1e-12;

type RateConditions = Pick<
  ProductCondition,
  'nominal_interest_rate' | 'is_variable' | 'index_rate_ref'
>;

/** Ugovorna godišnja stopa u procentima: nominalna (+ indeks ako je varijabilna). */
export function resolveContractAnnualRatePct(
  conditions: RateConditions,
): number {
  let annualRate = Number(conditions.nominal_interest_rate);
  if (conditions.is_variable && conditions.index_rate_ref) {
    annualRate += Number(conditions.index_rate_ref.current_value);
  }
  if (!Number.isFinite(annualRate)) {
    throw new BusinessValidationException(
      'Kamatna stopa finansijskog proizvoda nije ispravno definisana.',
    );
  }
  return annualRate;
}

export function assertValidTenure(months: number): void {
  if (!Number.isInteger(months) || months < 1) {
    throw new BusinessValidationException(
      'Period otplate mora biti ceo broj meseci veći od 0.',
    );
  }
}

/**
 * Mesečna rata (anuitet) za glavnicu, godišnju stopu u % i broj meseci.
 * Pri stopi 0% vraća linearan raspored glavnice (principal / months) umesto NaN.
 * Glavnica 0 (učešće = cena) daje ratu 0.
 */
export function calculateAnnuityPayment(
  principal: number,
  annualRatePct: number,
  months: number,
): number {
  assertValidTenure(months);
  if (!Number.isFinite(principal) || principal < 0) {
    throw new BusinessValidationException(
      'Učešće ne može biti veće od cene, a iznos kredita ne može biti negativan.',
    );
  }
  if (!Number.isFinite(annualRatePct)) {
    throw new BusinessValidationException('Kamatna stopa nije ispravan broj.');
  }
  if (principal === 0) return 0;

  const monthlyRate = annualRatePct / 100 / 12;
  if (Math.abs(monthlyRate) < ZERO_RATE_EPSILON) {
    return principal / months;
  }

  const growth = Math.pow(1 + monthlyRate, months);
  return (principal * monthlyRate * growth) / (growth - 1);
}

/**
 * Deo glavnice koji se otplaćuje ratama kada na kraju ostaje `residualValue`:
 * glavnica umanjena za sadašnju vrednost ostatka. Bez ostatka je cela glavnica.
 */
export function amountToAmortize(
  principal: number,
  residualValue: number,
  annualRatePct: number,
  months: number,
): number {
  return (
    principal - residualValue * Math.pow(1 + annualRatePct / 100 / 12, -months)
  );
}

/**
 * Buduća vrednost niza jednakih mesečnih uplata na kraju svakog meseca,
 * ukamaćenih mesečnom stopom do kraja perioda (uplata u mesecu k raste n-k meseci).
 */
export function futureValueOfMonthlySeries(
  payment: number,
  monthlyRate: number,
  months: number,
): number {
  if (months <= 0 || payment === 0) return 0;
  if (Math.abs(monthlyRate) < ZERO_RATE_EPSILON) return payment * months;
  return (payment * (Math.pow(1 + monthlyRate, months) - 1)) / monthlyRate;
}

/**
 * DTI u procentima (ukupne mesečne obaveze / mesečni neto prihod * 100).
 * RUBNI SLUČAJ: kada prihod nije pozitivan (0, negativan EBITDA ili nepoznat),
 * DTI nije definisan. Vraća se `null` (nikad Infinity/NaN), a pozivalac mora
 * eksplicitno da odbije zahtev.
 */
export function calculateDtiPercent(
  totalMonthlyDebt: number,
  monthlyNetIncome: number,
): number | null {
  if (!Number.isFinite(monthlyNetIncome) || monthlyNetIncome <= 0) return null;
  if (!Number.isFinite(totalMonthlyDebt)) return null;
  return (Math.max(totalMonthlyDebt, 0) / monthlyNetIncome) * 100;
}
