/** Ono što Google potvrdi o korisniku. */
export interface GoogleIdentity {
  googleId: string;
  email: string;
  firstName: string;
  lastName: string;
  /**
   * Google sam vodi tu adresu (Gmail ili Workspace), pa je sigurno korisnikova.
   * Za ostale je samo jednom proverio da je korisnik imao pristup sandučetu.
   */
  isEmailOwner: boolean;
}

const ISSUERS = ['https://accounts.google.com', 'accounts.google.com'];

const text = (value: unknown) => (typeof value === 'string' ? value : '');

/**
 * Čita ID token. Potpis se ne proverava, jer token stiže direktno od Google-a
 * preko HTTPS-a (OpenID Connect Core, 3.1.3.7). Token iz pregledača ovde ne sme.
 */
export function readIdToken(
  idToken: string,
  clientId: string,
  now: Date,
): GoogleIdentity {
  const payload = idToken.split('.')[1] ?? '';
  const claims = JSON.parse(
    Buffer.from(payload, 'base64url').toString('utf8'),
  ) as Record<string, unknown>;

  const googleId = text(claims.sub);
  const email = text(claims.email).toLowerCase();
  if (
    !ISSUERS.includes(text(claims.iss)) ||
    claims.aud !== clientId ||
    typeof claims.exp !== 'number' ||
    claims.exp * 1000 <= now.getTime() ||
    !googleId ||
    !email ||
    claims.email_verified !== true
  ) {
    throw new Error('Google ID token nije ispravan.');
  }
  return {
    googleId,
    email,
    firstName: text(claims.given_name),
    lastName: text(claims.family_name),
    isEmailOwner: email.endsWith('@gmail.com') || Boolean(text(claims.hd)),
  };
}
