import { createHash, randomBytes } from 'crypto';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readIdToken, type GoogleIdentity } from './google-identity';

const AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

/** Čuva se u cookie-ju dok je korisnik na Google-ovoj strani. */
export interface LoginAttempt {
  state: string;
  verifier: string;
  returnPath: string | null;
}

/** OAuth 2.0 sa Google-om: authorization code uz `state` i PKCE. */
@Injectable()
export class GoogleClient {
  constructor(private readonly config: ConfigService) {}

  get isConfigured(): boolean {
    return Boolean(this.config.get<string>('GOOGLE_CLIENT_ID'));
  }

  begin(returnPath: string | null): { url: string; attempt: LoginAttempt } {
    const state = randomBytes(24).toString('base64url');
    const verifier = randomBytes(32).toString('base64url');
    const query = new URLSearchParams({
      client_id: this.config.getOrThrow<string>('GOOGLE_CLIENT_ID'),
      redirect_uri: this.config.getOrThrow<string>('GOOGLE_CALLBACK_URL'),
      response_type: 'code',
      scope: 'openid email profile',
      state,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
      prompt: 'select_account',
    });
    return {
      url: `${AUTHORIZE_URL}?${query.toString()}`,
      attempt: { state, verifier, returnPath },
    };
  }

  async getIdentity(code: string, verifier: string): Promise<GoogleIdentity> {
    const clientId = this.config.getOrThrow<string>('GOOGLE_CLIENT_ID');
    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        code_verifier: verifier,
        client_id: clientId,
        client_secret: this.config.getOrThrow<string>('GOOGLE_CLIENT_SECRET'),
        redirect_uri: this.config.getOrThrow<string>('GOOGLE_CALLBACK_URL'),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const body = (await response.json()) as {
      id_token?: string;
      error?: string;
    };
    if (!response.ok || !body.id_token) {
      // Samo kod greške: odgovor može da sadrži tokene.
      throw new Error(`Google je odbio prijavu: ${body.error ?? 'nepoznato'}`);
    }
    return readIdToken(body.id_token, clientId, new Date());
  }
}
