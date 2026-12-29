import { BusinessValidationException } from 'src/common/exceptions/business-validation.exception';
import { ProductType } from 'src/common/entities/financial-product.entity';
import {
  amountToAmortize,
  assertValidTenure,
  calculateAnnuityPayment,
} from './loan-math';

/**
 * Rata finansijskog proizvoda, ista u simulacijama, ponudama i DTI-ju.
 *
 * - Kredit i finansijski lizing: otplaćuje se ceo finansirani iznos.
 * - Operativni lizing: zakup. Otplaćuje se samo deo cene koji se „potroši“ do
 *   kraja, uz kamatu, a vozilo se vraća po preostaloj vrednosti.
 */
export interface ProductInstallmentInput {
  productType: ProductType;
  /** Cena umanjena za učešće. */
  principal: number;
  annualRatePct: number;
  months: number;
  /** Procenjena vrednost vozila na kraju; obavezna samo za operativni lizing. */
  residualValue?: number | null;
}

export interface ProductInstallment {
  monthlyPayment: number;
  totalInterest: number;
  /** Vrednost sa kojom se vozilo vraća; 0 kada vozilo ostaje korisniku. */
  returnedValue: number;
}

export const isRental = (productType: ProductType): boolean =>
  productType === ProductType.OPERATING_LEASE;

/** Da li za ove uslove postoji zakup, tj. da li učešće ne pokriva ceo zakup. */
export function isRentalFeasible(
  input: Omit<ProductInstallmentInput, 'productType'>,
): boolean {
  return (
    typeof input.residualValue === 'number' &&
    amountToAmortize(
      input.principal,
      input.residualValue,
      input.annualRatePct,
      input.months,
    ) > 0
  );
}

export function calculateProductInstallment(
  input: ProductInstallmentInput,
): ProductInstallment {
  const { principal, annualRatePct, months } = input;
  assertValidTenure(months);

  let returnedValue = 0;
  if (isRental(input.productType)) {
    if (typeof input.residualValue !== 'number') {
      throw new BusinessValidationException(
        'Za operativni lizing je potrebna procenjena vrednost vozila na kraju zakupa.',
      );
    }
    if (!isRentalFeasible(input)) {
      throw new BusinessValidationException(
        'Učešće je veće od cene celog zakupa. Smanjite učešće ili izaberite duži rok.',
      );
    }
    returnedValue = input.residualValue;
  }

  const monthlyPayment = calculateAnnuityPayment(
    amountToAmortize(principal, returnedValue, annualRatePct, months),
    annualRatePct,
    months,
  );
  return {
    monthlyPayment,
    // Rate i vraćeno vozilo zajedno vraćaju glavnicu; sve preko toga je kamata.
    totalInterest: monthlyPayment * months + returnedValue - principal,
    returnedValue,
  };
}
