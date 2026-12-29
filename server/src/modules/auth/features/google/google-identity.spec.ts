import { readIdToken } from './google-identity';

const now = new Date('2026-12-29T12:00:00Z');
const valid = {
  iss: 'https://accounts.google.com',
  aud: 'nas-id',
  exp: now.getTime() / 1000 + 60,
  sub: '123',
  email: 'Pera@Gmail.com',
  email_verified: true,
  given_name: 'Pera',
};
const read = (changes: object = {}) =>
  readIdToken(
    `x.${Buffer.from(JSON.stringify({ ...valid, ...changes })).toString('base64url')}.y`,
    'nas-id',
    now,
  );

describe('readIdToken', () => {
  it('čita podatke, i kada prezimena nema', () => {
    expect(read()).toEqual({
      googleId: '123',
      email: 'pera@gmail.com',
      firstName: 'Pera',
      lastName: '',
      isEmailOwner: true,
    });
  });

  it('razlikuje adrese koje vodi Google od ostalih', () => {
    expect(read({ email: 'p@firma.rs', hd: 'firma.rs' }).isEmailOwner).toBe(
      true,
    );
    expect(read({ email: 'p@yahoo.com' }).isEmailOwner).toBe(false);
    expect(read({ email: 'p@gmail.com.lazni.rs' }).isEmailOwner).toBe(false);
  });

  it.each([
    ['tuđ izdavalac', { iss: 'https://lazni.rs' }],
    ['druga aplikacija', { aud: 'tudji-id' }],
    ['istekao', { exp: now.getTime() / 1000 }],
    ['nepotvrđen email', { email_verified: false }],
    ['bez naloga', { sub: undefined }],
  ])('odbija token: %s', (_, changes) => {
    expect(() => read(changes)).toThrow('nije ispravan');
  });
});
