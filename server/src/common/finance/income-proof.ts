import { DocumentStatus } from 'src/common/entities/user-document.entity';
import type { UserDocument } from 'src/common/entities/user-document.entity';
import type { User } from 'src/common/entities/user.entity';

/**
 * „Prihod potvrđen dokumentom“: administrator je uporedio dokument sa iznosom
 * na profilu. Potvrda važi samo za taj iznos i godinu dana.
 */
export const INCOME_PROOF_MONTHS = 12;

/** Iznos koji se potvrđuje: plata, ili EBITDA firme. `null` kada nije unet. */
export function getDeclaredIncome(
  user: Pick<User, 'individualProfile' | 'businessProfile'>,
): number | null {
  const income = Number(
    user.individualProfile?.monthly_net_income ??
      user.businessProfile?.ebitda ??
      0,
  );
  return income > 0 ? income : null;
}

type Proof = Pick<UserDocument, 'status' | 'verified_income' | 'verified_at'>;

export function isIncomeVerified(
  user: Pick<User, 'individualProfile' | 'businessProfile'> & {
    documents?: Proof[];
  },
  now = new Date(),
): boolean {
  const declared = getDeclaredIncome(user);
  if (declared === null) return false;
  const oldest = new Date(now);
  oldest.setMonth(oldest.getMonth() - INCOME_PROOF_MONTHS);
  return (user.documents ?? []).some(
    ({ status, verified_income, verified_at }) =>
      status === DocumentStatus.VERIFIED &&
      verified_income !== null &&
      Number(verified_income) === declared &&
      verified_at !== null &&
      new Date(verified_at) >= oldest,
  );
}
