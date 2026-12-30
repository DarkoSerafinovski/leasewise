import { ProductType } from 'src/common/entities/financial-product.entity';
import type { User } from 'src/common/entities/user.entity';
import type { IncomeAndDebt } from 'src/common/finance/suitability';
import {
  buildInquiryContent,
  toSharedData,
  type OfferFacts,
} from './inquiry-content';

const offer: OfferFacts = {
  providerName: 'OTP Banka',
  productType: ProductType.FINANCIAL_LEASE,
  vehicleName: 'Škoda Octavia',
  price: 30000,
  ratePct: 5.5,
  isVariable: false,
  downPaymentPct: 20,
  months: 60,
  monthlyPayment: 458.4,
};
const income: IncomeAndDebt = {
  monthlyNetIncome: 1500,
  externalMonthlyDebt: 200,
  creditLimitsMonthly: 0,
  source: 'individual',
};
const person = {
  email: 'ana@primer.rs',
  email_confirmed_at: new Date(),
  individualProfile: {
    first_name: 'Ana',
    last_name: 'Anić',
    employment_status: 'employed',
    savings: 12345,
  },
} as User;
const noExtras = { includeFinances: false };

describe('buildInquiryContent', () => {
  it('prikazuje kontakt i uslove', () => {
    const { sections, consentText } = buildInquiryContent(
      person,
      income,
      true,
      offer,
    );
    const values = sections.flatMap(({ rows }) => rows.map((r) => r.value));
    expect(values).toEqual([
      'Ana Anić',
      'ana@primer.rs',
      'Škoda Octavia',
      '30.000 €',
      'Finansijski lizing',
      '5,5%',
      '6.000 € (20%)',
      '60 meseci',
      '458 € mesečno',
    ]);
    expect(consentText).toContain('OTP Banka');
  });

  it('nikad ne sadrži ušteđevinu', () => {
    const content = buildInquiryContent(person, income, true, offer);
    expect(JSON.stringify(content)).not.toMatch(/12\.?345/);
  });

  it('javlja kući da email nije potvrđen', () => {
    const user = { ...person, email_confirmed_at: null } as User;
    const { sections } = buildInquiryContent(user, income, false, offer);
    expect(sections[0].rows).toContainEqual(
      expect.objectContaining({ key: 'email_confirmed', value: 'Ne' }),
    );
  });

  it('za firmu šalje naziv, PIB i EBITDA', () => {
    const company = {
      email: 'firma@primer.rs',
      email_confirmed_at: new Date(),
      businessProfile: {
        company_name: 'Primer d.o.o.',
        pib: '100000001',
        annual_revenue: 500000,
        ebitda: 80000,
      },
    } as User;
    const { sections, finances } = buildInquiryContent(
      company,
      { ...income, source: 'business' },
      false,
      offer,
    );
    expect(sections[0].rows.map((r) => r.key)).toEqual([
      'name',
      'pib',
      'email',
    ]);
    expect(finances?.rows.map((r) => r.key)).toEqual([
      'revenue',
      'ebitda',
      'debt',
      'verified',
    ]);
  });

  it('bez prihoda nema finansijskih podataka', () => {
    const content = buildInquiryContent(
      person,
      { ...income, monthlyNetIncome: null },
      false,
      offer,
    );
    expect(content.finances).toBeNull();
    expect(
      toSharedData(content, { includeFinances: true }).map((s) => s.key),
    ).toEqual(['contact', 'offer']);
  });

  it('otisak se menja sa primanjima i sa uslovima', () => {
    const print = (i: IncomeAndDebt, o: OfferFacts) =>
      buildInquiryContent(person, i, true, o).fingerprint;
    const base = print(income, offer);
    expect(print({ ...income }, { ...offer })).toBe(base);
    expect(print({ ...income, monthlyNetIncome: 1600 }, offer)).not.toBe(base);
    expect(print(income, { ...offer, ratePct: 5.6 })).not.toBe(base);
  });
});

describe('toSharedData', () => {
  const content = buildInquiryContent(person, income, true, offer);

  it('primanja šalje samo uz izbor kupca', () => {
    expect(toSharedData(content, noExtras)).toEqual(content.sections);
    expect(
      toSharedData(content, { includeFinances: true }).map((s) => s.key),
    ).toEqual(['contact', 'offer', 'finances']);
  });

  it('dodaje telefon i poruku', () => {
    const shared = toSharedData(content, {
      ...noExtras,
      phone: '060 123456',
      message: 'Zovite posle 16h.',
    });
    expect(shared[0].rows.at(-1)?.value).toBe('060 123456');
    expect(shared.at(-1)).toMatchObject({
      key: 'message',
      rows: [{ value: 'Zovite posle 16h.' }],
    });
    // Pregled ostaje nepromenjen.
    expect(content.sections[0].rows).toHaveLength(2);
  });
});
