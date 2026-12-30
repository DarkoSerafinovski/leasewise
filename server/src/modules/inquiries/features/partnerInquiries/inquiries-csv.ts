import {
  type Inquiry,
  InquiryStatus,
} from 'src/common/entities/inquiry.entity';
import { getInquiryNumber } from '../../inquiry-messages';

export const STATUS_LABELS: Record<InquiryStatus, string> = {
  [InquiryStatus.NEW]: 'Nov',
  [InquiryStatus.CONTACTED]: 'Kontaktiran',
  [InquiryStatus.OFFER_SENT]: 'Ponuda poslata',
  [InquiryStatus.WON]: 'Zaključen',
  [InquiryStatus.REJECTED]: 'Odbijen',
};

/** Ključevi redova iz `inquiry-content.ts`, redom kojim idu u tabelu. */
const DATA_COLUMNS: [string, string][] = [
  ['name', 'Ime ili firma'],
  ['pib', 'PIB'],
  ['email', 'Email'],
  ['email_confirmed', 'Email potvrđen'],
  ['phone', 'Telefon'],
  ['vehicle', 'Vozilo'],
  ['product', 'Vrsta'],
  ['price', 'Cena'],
  ['rate', 'Kamata'],
  ['down_payment', 'Učešće'],
  ['months', 'Rok'],
  ['payment', 'Procenjena rata'],
  ['income', 'Mesečna primanja'],
  ['employment', 'Izvor primanja'],
  ['revenue', 'Godišnji prihod'],
  ['ebitda', 'EBITDA'],
  ['debt', 'Mesečne obaveze'],
  ['verified', 'Prihod potvrđen dokumentom'],
  ['message', 'Poruka'],
];

/**
 * Tekst koji počinje znakom formule Excel bi izvršio, a poruku i ime upisuje
 * kupac. Apostrof ispred ga pretvara u običan tekst.
 */
function toCell(value: string): string {
  const safe = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** CSV za Excel sa našim podešavanjima: tačka-zarez i oznaka za UTF-8. */
export function buildInquiriesCsv(inquiries: Inquiry[]): string {
  const header = [
    'Broj upita',
    'Poslat',
    'Stanje',
    ...DATA_COLUMNS.map(([, label]) => label),
  ];
  const lines = inquiries.map((inquiry) => {
    const values = new Map(
      (inquiry.shared_data ?? [])
        .flatMap(({ rows }) => rows)
        .map(({ key, value }) => [key, value]),
    );
    // Podatak se upisuje samo kada adresa nije potvrđena.
    if (!values.has('email_confirmed')) values.set('email_confirmed', 'Da');
    return [
      getInquiryNumber(inquiry.id),
      inquiry.created_at.toLocaleString('sr-Latn-RS', {
        timeZone: 'Europe/Belgrade',
        dateStyle: 'short',
        timeStyle: 'short',
      }),
      STATUS_LABELS[inquiry.status],
      ...DATA_COLUMNS.map(([key]) => values.get(key) ?? ''),
    ];
  });
  return (
    '\uFEFF' +
    [header, ...lines].map((cells) => cells.map(toCell).join(';')).join('\r\n')
  );
}
