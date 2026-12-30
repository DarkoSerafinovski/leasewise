import { createHash } from 'crypto';
import { ProductType } from 'src/common/entities/financial-product.entity';
import type { InquirySection } from 'src/common/entities/inquiry.entity';
import type { User } from 'src/common/entities/user.entity';
import type { IncomeAndDebt } from 'src/common/finance/suitability';
import { formatMonths } from 'src/common/text/months';

/**
 * Šta kuća dobija uz upit. Isti sadržaj kupac vidi pre slanja, pa nov podatak
 * ne može da ode kući, a da ga kupac prethodno ne vidi.
 */
export interface InquiryContent {
  sections: InquirySection[];
  /** Šalje se samo kada kupac to izabere; `null` bez unetog prihoda. */
  finances: InquirySection | null;
  consentText: string;
  /** Menja se kada se promeni bilo šta od gornjeg. */
  fingerprint: string;
}

export interface OfferFacts {
  providerName: string;
  productType: ProductType;
  vehicleName: string;
  price: number;
  ratePct: number;
  isVariable: boolean;
  downPaymentPct: number;
  months: number;
  monthlyPayment: number;
}

const PRODUCT_LABELS: Record<ProductType, string> = {
  [ProductType.CASH_LOAN]: 'Keš kredit',
  [ProductType.FINANCIAL_LEASE]: 'Finansijski lizing',
  [ProductType.OPERATING_LEASE]: 'Operativni lizing',
  [ProductType.MORTGAGE]: 'Stambeni kredit',
};

const EMPLOYMENT_LABELS: Record<string, string> = {
  employed: 'Zaposlenje',
  self_employed: 'Samostalna delatnost',
  unemployed: 'Bez zaposlenja',
};

const money = (value: number) =>
  `${Math.round(value).toLocaleString('sr-Latn-RS')} €`;
const percent = (value: number) =>
  `${value.toLocaleString('sr-Latn-RS', { maximumFractionDigits: 2 })}%`;

const row = (key: string, label: string, value: string) => ({
  key,
  label,
  value,
});

function buildContact(user: User): InquirySection {
  const { individualProfile: person, businessProfile: company } = user;
  return {
    key: 'contact',
    title: 'Kontakt',
    rows: [
      ...(person
        ? [
            row(
              'name',
              'Ime i prezime',
              `${person.first_name} ${person.last_name}`,
            ),
          ]
        : []),
      ...(company
        ? [
            row('name', 'Firma', company.company_name),
            row('pib', 'PIB', company.pib),
          ]
        : []),
      row('email', 'Email', user.email),
      // Kuća treba da zna da adresa možda nije kupčeva.
      ...(user.email_confirmed_at
        ? []
        : [row('email_confirmed', 'Email adresa potvrđena', 'Ne')]),
    ],
  };
}

function buildOffer(offer: OfferFacts): InquirySection {
  const isRental = offer.productType === ProductType.OPERATING_LEASE;
  return {
    key: 'offer',
    title: 'Vozilo i uslovi',
    rows: [
      row('vehicle', 'Vozilo', offer.vehicleName),
      row('price', 'Cena', money(offer.price)),
      row('product', 'Vrsta', PRODUCT_LABELS[offer.productType]),
      row(
        'rate',
        offer.isVariable ? 'Promenljiva kamata' : 'Fiksna kamata',
        percent(offer.ratePct),
      ),
      row(
        'down_payment',
        'Učešće',
        `${money((offer.price * offer.downPaymentPct) / 100)} (${percent(offer.downPaymentPct)})`,
      ),
      row('months', 'Rok', formatMonths(offer.months)),
      row(
        'payment',
        isRental ? 'Procenjena zakupnina' : 'Procenjena rata',
        `${money(offer.monthlyPayment)} mesečno`,
      ),
    ],
  };
}

function buildFinances(
  user: User,
  income: IncomeAndDebt,
  isIncomeVerified: boolean,
): InquirySection | null {
  if (!((income.monthlyNetIncome ?? 0) > 0)) return null;
  const { individualProfile: person, businessProfile: company } = user;
  const rows = company
    ? [
        row(
          'revenue',
          'Godišnji prihod',
          money(Number(company.annual_revenue)),
        ),
        row('ebitda', 'EBITDA', money(Number(company.ebitda))),
      ]
    : [
        row('income', 'Mesečna primanja', money(income.monthlyNetIncome ?? 0)),
        row(
          'employment',
          'Izvor primanja',
          EMPLOYMENT_LABELS[person?.employment_status ?? ''] ?? 'Nije uneto',
        ),
      ];
  return {
    key: 'finances',
    title: 'Primanja i obaveze',
    rows: [
      ...rows,
      row(
        'debt',
        'Mesečne rate i 5% limita kartica',
        money(income.externalMonthlyDebt),
      ),
      row(
        'verified',
        'Prihod potvrđen dokumentom na Leasewise-u',
        isIncomeVerified ? 'Da' : 'Ne',
      ),
    ],
  };
}

/** Tekst još treba da pregleda pravnik. */
export const buildConsentText = (providerName: string) =>
  `Dajem saglasnost da Leasewise prikazane podatke prosledi kući ${providerName}, da bi me kontaktirala povodom ovog upita. Saglasnost važi samo za ovaj upit i mogu da je povučem u svakom trenutku.`;

export function buildInquiryContent(
  user: User,
  income: IncomeAndDebt,
  isIncomeVerified: boolean,
  offer: OfferFacts,
): InquiryContent {
  const content = {
    sections: [buildContact(user), buildOffer(offer)],
    finances: buildFinances(user, income, isIncomeVerified),
    consentText: buildConsentText(offer.providerName),
  };
  return {
    ...content,
    fingerprint: createHash('sha256')
      .update(JSON.stringify(content))
      .digest('hex'),
  };
}

export interface InquiryExtras {
  includeFinances: boolean;
  phone?: string;
  message?: string;
}

/** Konačan snimak: prikazani podaci i ono što je kupac sam upisao. */
export function toSharedData(
  content: InquiryContent,
  { includeFinances, phone, message }: InquiryExtras,
): InquirySection[] {
  const shared = content.sections.map((section) =>
    section.key === 'contact' && phone
      ? { ...section, rows: [...section.rows, row('phone', 'Telefon', phone)] }
      : section,
  );
  if (includeFinances && content.finances) shared.push(content.finances);
  if (message) {
    shared.push({
      key: 'message',
      title: 'Poruka',
      rows: [row('message', 'Poruka', message)],
    });
  }
  return shared;
}
