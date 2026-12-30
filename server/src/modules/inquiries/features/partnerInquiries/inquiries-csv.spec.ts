import {
  type Inquiry,
  type InquirySection,
  InquiryStatus,
} from 'src/common/entities/inquiry.entity';
import { buildInquiriesCsv } from './inquiries-csv';

const inquiry = (rows: [string, string][]) =>
  ({
    id: '413e38f6-78ae-4ada-9cca-2b0f26f11138',
    created_at: new Date('2026-12-29T19:00:00Z'),
    status: InquiryStatus.CONTACTED,
    shared_data: [
      {
        key: 'contact',
        title: 'Kontakt',
        rows: rows.map(([key, value]) => ({ key, label: key, value })),
      } satisfies InquirySection,
    ],
  }) as Inquiry;

const cells = (csv: string, line: number) =>
  csv.replace('\uFEFF', '').split('\r\n')[line].split(';');

describe('buildInquiriesCsv', () => {
  it('počinje oznakom za UTF-8 i zaglavljem', () => {
    const csv = buildInquiriesCsv([]);
    expect(csv.startsWith('\uFEFF"Broj upita";"Poslat";"Stanje"')).toBe(true);
    expect(csv).not.toContain('\r\n');
  });

  it('upisuje broj, stanje i podatke u iste kolone', () => {
    const csv = buildInquiriesCsv([
      inquiry([
        ['name', 'Ana Anić'],
        ['email', 'ana@primer.rs'],
      ]),
    ]);
    const header = cells(csv, 0);
    const row = cells(csv, 1);
    expect(row).toHaveLength(header.length);
    expect(row[0]).toBe('"413E38F6"');
    expect(row[1]).toContain('20:00');
    expect(row[2]).toBe('"Kontaktiran"');
    expect(row[header.indexOf('"Ime ili firma"')]).toBe('"Ana Anić"');
    expect(row[header.indexOf('"Email potvrđen"')]).toBe('"Da"');
    expect(row[header.indexOf('"Mesečna primanja"')]).toBe('""');
  });

  it.each(['=HYPERLINK("x")', '+38160', '-1+1', '@SUM(A1)', '\t=1'])(
    'ne dozvoljava formulu %p',
    (value) => {
      const csv = buildInquiriesCsv([inquiry([['message', value]])]);
      expect(csv).toContain(`"'${value.replace(/"/g, '""')}"`);
    },
  );
});
