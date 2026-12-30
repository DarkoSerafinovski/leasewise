import { toSlug } from './slug';

describe('toSlug', () => {
  it('uklanja naša slova, razmake i znakove', () => {
    expect(toSlug('Auto kuća Đorđević & sin')).toBe('auto-kuca-djordjevic-sin');
    expect(toSlug('  OTP Banka! ')).toBe('otp-banka');
    expect(toSlug('ŽŠČĆ')).toBe('zscc');
  });

  it('uvek daje upotrebljivu adresu', () => {
    expect(toSlug('!!!')).toBe('strana');
    expect(toSlug('a'.repeat(100))).toHaveLength(70);
  });
});
