import { describeError } from './describe-error';

describe('describeError', () => {
  it('ne prenosi parametre upita ni detail (lozinka, JMBG, email)', () => {
    const err = Object.assign(
      new Error('duplicate key value violates unique constraint "UQ_x"'),
      {
        name: 'QueryFailedError',
        code: '23505',
        parameters: ['ana@example.com', '$2b$10$hashlozinke', '0101990710011'],
        query: 'INSERT INTO "users" ...',
        detail: 'Key (email)=(ana@example.com) already exists.',
      },
    );
    const out = describeError(err);
    expect(out).toBe(
      'QueryFailedError [23505]: duplicate key value violates unique constraint "UQ_x"',
    );
    expect(out).not.toMatch(/example\.com|hashlozinke|0101990710011|INSERT/);
  });

  it('radi i za ne-Error vrednosti', () => {
    expect(describeError('pukao timeout')).toBe('pukao timeout');
    expect(describeError({ password: 'tajna' })).toBe('Nepoznata greška');
  });
});
