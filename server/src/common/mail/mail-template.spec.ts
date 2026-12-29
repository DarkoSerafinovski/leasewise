import { renderMail } from './mail-template';

describe('renderMail', () => {
  const mail = renderMail({
    subject: 'Nova lozinka',
    paragraphs: ['Važi <jedan> sat.'],
    action: { label: 'Otvorite', url: 'https://primer.rs/a#b' },
  });

  it('puts the link in both versions', () => {
    expect(mail.html).toContain('href="https://primer.rs/a#b"');
    expect(mail.text).toContain('Otvorite: https://primer.rs/a#b');
  });

  it('escapes text in HTML', () => {
    expect(mail.html).toContain('Važi &lt;jedan&gt; sat.');
    expect(mail.text).toContain('Važi <jedan> sat.');
  });
});
