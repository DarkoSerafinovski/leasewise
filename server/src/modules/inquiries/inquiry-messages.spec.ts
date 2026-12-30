import { InquiryStatus } from 'src/common/entities/inquiry.entity';
import { describeForPartner, describeStatus } from './inquiry-messages';

describe('poruke o upitima', () => {
  it('kući šalju samo broj i vozilo', () => {
    const inquiry = {
      id: '413e38f6-78ae-4ada-9cca-2b0f26f11138',
      vehicle_name: 'BMW 320d',
    };
    expect(describeForPartner(inquiry, 'new').body).toContain(
      'Upit 413E38F6, BMW 320d.',
    );
    expect(describeForPartner(inquiry, 'withdrawn').body).toContain(
      'obrišite ih i tamo',
    );
  });

  it('kupcu javljaju svako stanje osim povratka na nov', () => {
    const messages = Object.values(InquiryStatus).map((status) =>
      describeStatus(status, 'OTP Banka', 'BMW 320d'),
    );
    expect(messages[0]).toBeNull();
    expect(
      messages.slice(1).every((m) => m?.title.startsWith('OTP Banka')),
    ).toBe(true);
  });
});
