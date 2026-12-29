import type { BusinessProfile } from 'src/common/entities/business-profile.entity';
import type { IndividualProfile } from 'src/common/entities/individual-profile.entity';
import { DocumentStatus } from 'src/common/entities/user-document.entity';
import { getDeclaredIncome, isIncomeVerified } from './income-proof';

const NOW = new Date(2026, 11, 28);
// Decimalne kolone iz baze stižu kao tekst.
const person = {
  individualProfile: {
    monthly_net_income: '1250.00',
  } as unknown as IndividualProfile,
};
const proof = {
  status: DocumentStatus.VERIFIED,
  verified_income: '1250.00' as unknown as number,
  verified_at: new Date(2026, 5, 1),
};
const check = (changes: Partial<typeof proof> | { verified_income: null }) =>
  isIncomeVerified({ ...person, documents: [{ ...proof, ...changes }] }, NOW);

describe('potvrda prihoda', () => {
  it('važi za iznos koji je potvrđen', () => {
    expect(check({})).toBe(true);
  });

  it('prestaje kada korisnik promeni prihod', () => {
    expect(check({ verified_income: 1_000 })).toBe(false);
  });

  it('prestaje posle godinu dana', () => {
    expect(check({ verified_at: new Date(2025, 11, 28) })).toBe(true);
    expect(check({ verified_at: new Date(2025, 11, 27) })).toBe(false);
  });

  it('ne važi za dokument koji nije odobren ili ne dokazuje prihod', () => {
    expect(check({ status: DocumentStatus.PENDING })).toBe(false);
    expect(check({ status: DocumentStatus.REJECTED })).toBe(false);
    expect(check({ verified_income: null })).toBe(false);
    expect(isIncomeVerified(person, NOW)).toBe(false);
  });

  it('kod firme se potvrđuje EBITDA, a prihod koji nije unet ne može', () => {
    const company = (ebitda: string) => ({
      businessProfile: { ebitda } as unknown as BusinessProfile,
    });
    expect(getDeclaredIncome(company('50000.00'))).toBe(50_000);
    expect(getDeclaredIncome(company('0.00'))).toBeNull();
    expect(getDeclaredIncome({})).toBeNull();
  });
});
